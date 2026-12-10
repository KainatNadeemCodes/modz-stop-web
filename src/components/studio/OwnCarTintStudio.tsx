"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Brush,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Flame,
  MessageCircle,
  Pentagon,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { TINT_SHADES } from "@/lib/studio-config";
import { buildWhatsAppUrl } from "@/lib/seo";

interface Point {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
}

interface WindowZone {
  id: string;
  label: string;
  kind: "rear" | "front";
  points: Point[];
}

interface BrushStroke {
  points: Point[];
  size: number; // relative to canvas width
  mode: "paint" | "erase";
}

// Pre-aligned to /images/studio/wrap-before.jpg (pure side profile Audi saloon)
const DEFAULT_ZONES: WindowZone[] = [
  {
    id: "front-side",
    label: "Front Side",
    kind: "front",
    points: [
      { x: 0.378, y: 0.506 },
      { x: 0.448, y: 0.422 },
      { x: 0.542, y: 0.394 },
      { x: 0.528, y: 0.502 },
    ],
  },
  {
    id: "rear-side",
    label: "Rear Side",
    kind: "rear",
    points: [
      { x: 0.562, y: 0.395 },
      { x: 0.662, y: 0.405 },
      { x: 0.752, y: 0.494 },
      { x: 0.655, y: 0.498 },
      { x: 0.556, y: 0.501 },
    ],
  },
];

interface OwnCarTintStudioProps {
  whatsappNumber: string;
  defaultImageUrl?: string;
}

export function OwnCarTintStudio({
  whatsappNumber,
  defaultImageUrl = "/images/studio/wrap-before.jpg",
}: OwnCarTintStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageSrc, setImageSrc] = useState<string>(defaultImageUrl);
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);
  const [imageReady, setImageReady] = useState(false);

  const [rearTintIndex, setRearTintIndex] = useState(3); // 20% Dark Smoke
  const [tintFrontToo, setTintFrontToo] = useState(false);
  const [frontTintIndex, setFrontTintIndex] = useState(1); // 50% preview if toggled

  const [toolMode, setToolMode] = useState<"polygon" | "brush" | "erase">("polygon");
  const [brushSize, setBrushSize] = useState(0.032);
  const [showGuides, setShowGuides] = useState(true);
  const [compareSplit, setCompareSplit] = useState<number | null>(null);

  const [zones, setZones] = useState<WindowZone[]>(DEFAULT_ZONES);
  const [strokes, setStrokes] = useState<BrushStroke[]>([]);

  const dragRef = useRef<{
    type: "vertex" | "split" | "brush";
    zoneId?: string;
    pointIndex?: number;
  } | null>(null);

  const rearShade = TINT_SHADES[rearTintIndex] ?? TINT_SHADES[3];
  const frontShade = TINT_SHADES[frontTintIndex] ?? TINT_SHADES[0];

  // Load image into HTMLImageElement
  useEffect(() => {
    setImageReady(false);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      setImageReady(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const drawTintLayer = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      options?: { includeGuides?: boolean; includeWatermark?: boolean }
    ) => {
      const img = imageRef.current;
      if (!img) return;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const renderZoneTint = (
        opacity: number,
        tintColor: string,
        drawMaskPath: (mCtx: CanvasRenderingContext2D) => void
      ) => {
        const maskCanvas = document.createElement("canvas");
        maskCanvas.width = width;
        maskCanvas.height = height;
        const mCtx = maskCanvas.getContext("2d");
        if (!mCtx) return;

        mCtx.save();
        mCtx.filter = "blur(2.5px)";
        drawMaskPath(mCtx);
        mCtx.restore();

        // Build tinted composite offscreen
        const tintCanvas = document.createElement("canvas");
        tintCanvas.width = width;
        tintCanvas.height = height;
        const tCtx = tintCanvas.getContext("2d");
        if (!tCtx) return;

        // Draw base photo clipped to mask
        tCtx.drawImage(maskCanvas, 0, 0);
        tCtx.globalCompositeOperation = "source-in";
        tCtx.drawImage(img, 0, 0, width, height);

        // Realistic ceramic film darkening (multiply preserves cabin depth)
        tCtx.globalCompositeOperation = "source-atop";
        tCtx.fillStyle = tintColor;
        tCtx.globalAlpha = Math.min(0.94, opacity * 0.96);
        tCtx.fillRect(0, 0, width, height);

        // Secondary deep charcoal pass for authentic 5%-20% darkness
        tCtx.fillStyle = "#03050a";
        tCtx.globalAlpha = Math.max(0, (opacity - 0.3) * 0.85);
        tCtx.fillRect(0, 0, width, height);

        // Subtle studio glossy glass reflection along upper third
        const sheen = tCtx.createLinearGradient(0, height * 0.25, 0, height * 0.62);
        sheen.addColorStop(0, "rgba(224, 242, 254, 0.24)");
        sheen.addColorStop(0.35, "rgba(186, 230, 253, 0.06)");
        sheen.addColorStop(1, "rgba(0, 0, 0, 0)");
        tCtx.fillStyle = sheen;
        tCtx.globalAlpha = 1;
        tCtx.fillRect(0, 0, width, height);

        // Composite onto main canvas (respecting Before/After split if active)
        ctx.save();
        if (compareSplit !== null) {
          const splitX = width * compareSplit;
          ctx.beginPath();
          ctx.rect(splitX, 0, width - splitX, height);
          ctx.clip();
        }
        ctx.drawImage(tintCanvas, 0, 0);
        ctx.restore();
      };

      // 1) Rear windows (polygon zones of kind "rear" + brush strokes)
      const rearZones = zones.filter((z) => z.kind === "rear");
      if (rearZones.length > 0 || strokes.length > 0) {
        renderZoneTint(rearShade.glassOpacity, rearShade.glassColor, (mCtx) => {
          mCtx.fillStyle = "#ffffff";
          for (const zone of rearZones) {
            if (zone.points.length < 3) continue;
            mCtx.beginPath();
            mCtx.moveTo(zone.points[0].x * width, zone.points[0].y * height);
            for (let i = 1; i < zone.points.length; i++) {
              mCtx.lineTo(zone.points[i].x * width, zone.points[i].y * height);
            }
            mCtx.closePath();
            mCtx.fill();
          }

          for (const stroke of strokes) {
            if (stroke.points.length === 0) continue;
            mCtx.save();
            mCtx.globalCompositeOperation =
              stroke.mode === "erase" ? "destination-out" : "source-over";
            mCtx.strokeStyle = "#ffffff";
            mCtx.lineCap = "round";
            mCtx.lineJoin = "round";
            mCtx.lineWidth = stroke.size * width;
            mCtx.beginPath();
            mCtx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height);
            for (let i = 1; i < stroke.points.length; i++) {
              mCtx.lineTo(stroke.points[i].x * width, stroke.points[i].y * height);
            }
            mCtx.stroke();
            mCtx.restore();
          }
        });
      }

      // 2) Front windows (only if user toggles front tint preview on, or clear UV 70%)
      const frontZones = zones.filter((z) => z.kind === "front");
      if (frontZones.length > 0 && tintFrontToo) {
        renderZoneTint(frontShade.glassOpacity, frontShade.glassColor, (mCtx) => {
          mCtx.fillStyle = "#ffffff";
          for (const zone of frontZones) {
            if (zone.points.length < 3) continue;
            mCtx.beginPath();
            mCtx.moveTo(zone.points[0].x * width, zone.points[0].y * height);
            for (let i = 1; i < zone.points.length; i++) {
              mCtx.lineTo(zone.points[i].x * width, zone.points[i].y * height);
            }
            mCtx.closePath();
            mCtx.fill();
          }
        });
      }

      // 3) Glowing Cyan Cut Outlines & Draggable Handles (inspired by tint_video.mp4!)
      if (options?.includeGuides && showGuides && toolMode === "polygon") {
        for (const zone of zones) {
          const isRear = zone.kind === "rear";
          const activeColor =
            isRear || tintFrontToo ? "#38bdf8" : "rgba(148, 163, 184, 0.55)";

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(zone.points[0].x * width, zone.points[0].y * height);
          for (let i = 1; i < zone.points.length; i++) {
            ctx.lineTo(zone.points[i].x * width, zone.points[i].y * height);
          }
          ctx.closePath();
          ctx.strokeStyle = activeColor;
          ctx.lineWidth = Math.max(2, width * 0.0024);
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = isRear || tintFrontToo ? 10 : 0;
          ctx.stroke();

          // Corner handles
          const r = Math.max(6, width * 0.008);
          for (const pt of zone.points) {
            ctx.beginPath();
            ctx.arc(pt.x * width, pt.y * height, r, 0, Math.PI * 2);
            ctx.fillStyle = "#05070b";
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = activeColor;
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 4) Before/After Split Line
      if (compareSplit !== null) {
        const sx = width * compareSplit;
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = Math.max(2.5, width * 0.0028);
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();
        ctx.restore();
      }

      // 5) Optional subtle export watermark
      if (options?.includeWatermark) {
        ctx.save();
        const barH = Math.max(40, Math.round(height * 0.07));
        ctx.fillStyle = "rgba(5, 6, 9, 0.82)";
        ctx.fillRect(0, height - barH, width, barH);
        ctx.fillStyle = "#38bdf8";
        ctx.font = `700 ${Math.round(barH * 0.36)}px monospace`;
        ctx.fillText(
          `MODZ STOP LTD · DERBY · ${rearShade.label.toUpperCase()} TINT PREVIEW`,
          Math.round(width * 0.025),
          height - Math.round(barH * 0.34)
        );
        ctx.restore();
      }
    },
    [zones, strokes, rearShade, frontShade, tintFrontToo, showGuides, toolMode, compareSplit]
  );

  // Render live canvas whenever state changes
  useEffect(() => {
    if (!imageReady || !canvasRef.current || !imageRef.current) return;
    const canvas = canvasRef.current;
    const img = imageRef.current;
    const maxW = 1280;
    const scale = Math.min(1, maxW / img.naturalWidth);
    const w = Math.max(640, Math.round(img.naturalWidth * scale));
    const h = Math.round((img.naturalHeight / img.naturalWidth) * w);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawTintLayer(ctx, w, h, { includeGuides: true, includeWatermark: false });
  }, [imageReady, drawTintLayer]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    // Check split handle first
    if (compareSplit !== null && Math.abs(pt.x - compareSplit) < 0.04) {
      dragRef.current = { type: "split" };
      return;
    }

    if (toolMode === "polygon" && showGuides) {
      // Find nearest corner vertex within generous mobile touch radius
      let best: { zoneId: string; pointIndex: number; dist: number } | null = null;
      for (const zone of zones) {
        zone.points.forEach((p, idx) => {
          const dist = Math.hypot(p.x - pt.x, p.y - pt.y);
          if (dist < 0.055 && (!best || dist < best.dist)) {
            best = { zoneId: zone.id, pointIndex: idx, dist };
          }
        });
      }
      if (best) {
        const found = best as { zoneId: string; pointIndex: number };
        dragRef.current = {
          type: "vertex",
          zoneId: found.zoneId,
          pointIndex: found.pointIndex,
        };
        return;
      }
    }

    if (toolMode === "brush" || toolMode === "erase") {
      dragRef.current = { type: "brush" };
      setStrokes((prev) => [
        ...prev,
        {
          points: [pt],
          size: brushSize,
          mode: toolMode === "erase" ? "erase" : "paint",
        },
      ]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const pt = getNormalizedPoint(e);

    if (dragRef.current.type === "split") {
      setCompareSplit(Math.min(0.95, Math.max(0.05, pt.x)));
      return;
    }

    if (
      dragRef.current.type === "vertex" &&
      dragRef.current.zoneId !== undefined &&
      dragRef.current.pointIndex !== undefined
    ) {
      const { zoneId, pointIndex } = dragRef.current;
      setZones((prev) =>
        prev.map((z) =>
          z.id === zoneId
            ? {
                ...z,
                points: z.points.map((p, i) => (i === pointIndex ? pt : p)),
              }
            : z
        )
      );
      return;
    }

    if (dragRef.current.type === "brush") {
      setStrokes((prev) => {
        if (prev.length === 0) return prev;
        const next = [...prev];
        const last = next[next.length - 1];
        next[next.length - 1] = {
          ...last,
          points: [...last.points, pt],
        };
        return next;
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      dragRef.current = null;
    }
  };

  const handleUploadCar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    setIsCustomPhoto(true);
    setStrokes([]);
    setShowGuides(true);
    setToolMode("polygon");
    // Center neat starter rear + front window quads for easy 5-second drag alignment
    setZones([
      {
        id: "front-side",
        label: "Front Side",
        kind: "front",
        points: [
          { x: 0.32, y: 0.38 },
          { x: 0.48, y: 0.32 },
          { x: 0.49, y: 0.48 },
          { x: 0.3, y: 0.48 },
        ],
      },
      {
        id: "rear-side",
        label: "Rear Side",
        kind: "rear",
        points: [
          { x: 0.51, y: 0.32 },
          { x: 0.72, y: 0.36 },
          { x: 0.75, y: 0.48 },
          { x: 0.51, y: 0.48 },
        ],
      },
    ]);
  };

  const handleAddRearWindow = () => {
    setToolMode("polygon");
    setShowGuides(true);
    setZones((prev) => [
      ...prev,
      {
        id: `rear-${Date.now()}`,
        label: "Extra Glass",
        kind: "rear",
        points: [
          { x: 0.68, y: 0.36 },
          { x: 0.82, y: 0.38 },
          { x: 0.84, y: 0.48 },
          { x: 0.68, y: 0.48 },
        ],
      },
    ]);
  };

  const handleDownloadPreview = () => {
    const img = imageRef.current;
    if (!img) return;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = Math.min(1600, img.naturalWidth);
    exportCanvas.height = Math.round(
      (img.naturalHeight / img.naturalWidth) * exportCanvas.width
    );
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    drawTintLayer(ctx, exportCanvas.width, exportCanvas.height, {
      includeGuides: false,
      includeWatermark: true,
    });

    const link = document.createElement("a");
    link.download = `modz-stop-${rearShade.id}-preview.png`;
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
  };

  const whatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service: "Auto Window Tinting",
    tintShade: tintFrontToo
      ? `Rear: ${rearShade.label} · Front Preview: ${frontShade.label}`
      : `Rear Glass: ${rearShade.label} (UK Road-Legal Setup)`,
    notes: isCustomPhoto
      ? "I previewed this tint shade on my own car photo using the MODZ STOP LTD Tint Studio!"
      : "Configured in the MODZ STOP LTD Tint Studio.",
  });

  return (
    <section
      id="own-car-tint"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#07090e] p-5 sm:p-8 lg:p-10"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />

      {/* Header Row */}
      <div className="relative flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            Own-Car Tint Preview · 100% Private In-Browser
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Try tint on your own car.
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-slate-400">
            Upload a side photo of your car, drag the cyan glass corners onto your windows (or brush over them), and test real tint percentages live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadCar}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            <Upload className="h-4 w-4" />
            {isCustomPhoto ? "Change Car Photo" : "Upload Your Car Photo"}
          </button>
          <button
            type="button"
            onClick={handleDownloadPreview}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition hover:border-sky-400/50 hover:text-sky-200"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Save Preview
          </button>
        </div>
      </div>

      {/* Workspace Split */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive Canvas Stage */}
        <div className="lg:col-span-8">
          {/* Compact Tool Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setToolMode("polygon");
                  setShowGuides(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  toolMode === "polygon"
                    ? "border-sky-400 bg-sky-400/15 text-sky-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <Pentagon className="h-3.5 w-3.5" />
                Drag Corners
              </button>
              <button
                type="button"
                onClick={() => setToolMode("brush")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  toolMode === "brush"
                    ? "border-sky-400 bg-sky-400/15 text-sky-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <Brush className="h-3.5 w-3.5" />
                Paint Glass
              </button>
              <button
                type="button"
                onClick={() => setToolMode("erase")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  toolMode === "erase"
                    ? "border-sky-400 bg-sky-400/15 text-sky-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                Erase
              </button>
              {toolMode === "polygon" ? (
                <button
                  type="button"
                  onClick={handleAddRearWindow}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-white/25 hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-sky-400" />
                  Add Glass
                </button>
              ) : (
                <label className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
                  Size
                  <input
                    type="range"
                    min={0.012}
                    max={0.07}
                    step={0.004}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-16 accent-sky-400"
                  />
                </label>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCompareSplit((prev) => (prev === null ? 0.5 : null))
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  compareSplit !== null
                    ? "border-sky-400 bg-sky-400/15 text-sky-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Split Compare
              </button>
              <button
                type="button"
                onClick={() => setShowGuides((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                {showGuides ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide Outlines
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 text-sky-400" />
                    Show Outlines
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStrokes([]);
                  setZones(DEFAULT_ZONES);
                  setCompareSplit(null);
                }}
                aria-label="Reset tint mask"
                className="rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Canvas */}
          <div
            ref={containerRef}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-black"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block w-full cursor-crosshair select-none touch-none"
            />
            {compareSplit !== null ? (
              <>
                <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-300 backdrop-blur-md">
                  Before (Untinted)
                </span>
                <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-sky-400/40 bg-black/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sky-300 backdrop-blur-md">
                  After ({rearShade.shortLabel})
                </span>
              </>
            ) : (
              <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-sky-400/35 bg-black/75 px-3 py-1 font-mono text-[11px] text-sky-300 backdrop-blur-md">
                {rearShade.shortLabel} · {rearShade.tagline}
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            Tip: Drag the glowing cyan dots onto your window corners, then tap &ldquo;Hide Outlines&rdquo; for a clean showroom view. Your photo never leaves your device.
          </p>
        </div>

        {/* Right: Clean Shade & Legal Controls */}
        <div className="studio-glass flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-4">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400">
                  Rear Glass Shade
                </span>
                <span className="font-mono text-sm font-bold text-white">
                  {rearShade.vlt}% VLT
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={TINT_SHADES.length - 1}
                step={1}
                value={rearTintIndex}
                aria-label="Choose rear window tint shade"
                onChange={(e) => setRearTintIndex(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400"
              />

              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {TINT_SHADES.map((shade, idx) => (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => setRearTintIndex(idx)}
                    className={`rounded-xl border py-2 font-mono text-[11px] font-semibold transition ${
                      idx === rearTintIndex
                        ? "border-sky-400 bg-sky-400 text-slate-950"
                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {shade.vlt}%
                  </button>
                ))}
              </div>
            </div>

            {/* Front Glass Legal Toggle */}
            <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">
                    Preview Front Side Glass
                  </p>
                  <p className="text-[11px] text-slate-400">
                    UK law requires ≥70% light on front windows
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTintFrontToo((v) => !v)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition ${
                    tintFrontToo
                      ? "bg-sky-400 text-slate-950"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  {tintFrontToo ? "ON" : "UK LEGAL"}
                </button>
              </div>
              {tintFrontToo ? (
                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {[0, 1, 2].map((idx) => (
                    <button
                      key={TINT_SHADES[idx].id}
                      type="button"
                      onClick={() => setFrontTintIndex(idx)}
                      className={`rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition ${
                        frontTintIndex === idx
                          ? "border-sky-400 bg-sky-400/20 text-sky-200"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      {TINT_SHADES[idx].shortLabel}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Compact Live Telemetry */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-black/35 p-3">
                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Flame className="h-3.5 w-3.5 text-sky-400" />
                  Heat Reject
                </span>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {rearShade.heatRejection}%
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/35 p-3">
                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
                  UV Block
                </span>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {rearShade.uvBlock}%
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-3 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
            >
              <MessageCircle className="h-4 w-4" />
              Book {rearShade.shortLabel} Tint on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
