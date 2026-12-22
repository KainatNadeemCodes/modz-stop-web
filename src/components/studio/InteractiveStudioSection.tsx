"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Check,
  Eye,
  Flame,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { TINT_SHADES, WRAP_FINISHES } from "@/lib/studio-config";
import { buildWhatsAppUrl } from "@/lib/seo";

interface InteractiveStudioSectionProps {
  whatsappNumber: string;
  businessName: string;
  city: string;
  postcode: string;
  openDaysSummary: string;
}

// Pixel-aligned window pane paths mapped directly to the 16:9 Mercedes-AMG G-Class studio photographs (viewBox 1000 x 562.5)
const GWAGON_REAR_WINDOWS = [
  // Rear cargo quarter glass
  "M 204 195 L 267 191 L 255 258 L 193 258 Z",
  // Rear passenger door glass
  "M 294 190 L 362 186 L 353 256 L 288 257 Z",
];

// Front passenger/driver side glass (curving cleanly around the wing mirror)
const GWAGON_FRONT_WINDOW =
  "M 392 185 L 460 182 L 476 237 L 442 240 L 437 256 L 388 256 Z";

// Auto-showcase reel steps (inspired by tint_video.mp4)
const SHOWCASE_SEQUENCE: Array<{
  wrapId: string;
  tintIndex: number;
  focus: "tint" | "wrap";
}> = [
  { wrapId: "obsidian-gloss", tintIndex: 0, focus: "tint" }, // Clear 70%
  { wrapId: "obsidian-gloss", tintIndex: 1, focus: "tint" }, // 50%
  { wrapId: "obsidian-gloss", tintIndex: 3, focus: "tint" }, // 20% Dark Smoke
  { wrapId: "obsidian-gloss", tintIndex: 4, focus: "tint" }, // 5% Limo
  { wrapId: "satin-black", tintIndex: 3, focus: "wrap" }, // Satin Black
  { wrapId: "candy-red", tintIndex: 3, focus: "wrap" }, // Candy Red
  { wrapId: "midnight-purple", tintIndex: 3, focus: "wrap" }, // Midnight Purple
  { wrapId: "nardo-grey", tintIndex: 3, focus: "wrap" }, // Nardo Grey
];

export function InteractiveStudioSection({
  whatsappNumber,
  businessName,
  city,
  postcode,
  openDaysSummary,
}: InteractiveStudioSectionProps) {
  const [wrapId, setWrapId] = useState<string>("obsidian-gloss");
  const [tintIndex, setTintIndex] = useState<number>(3); // Default 20% Dark Smoke
  const [previewFrontGlass, setPreviewFrontGlass] = useState<boolean>(false);
  const [showGlassOutline, setShowGlassOutline] = useState<boolean>(true);
  const [activeFocus, setActiveFocus] = useState<"tint" | "wrap">("tint");
  const [motionPlaying, setMotionPlaying] = useState<boolean>(true);
  const [autoShowcase, setAutoShowcase] = useState<boolean>(true);
  const [sequenceStep, setSequenceStep] = useState<number>(2);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isHovering, setIsHovering] = useState<boolean>(false);

  // Continuous live showroom showcase cycling tint shades & wrap colours smoothly (pauses as soon as user picks manually)
  useEffect(() => {
    if (!autoShowcase || !motionPlaying) return;
    const timer = setInterval(() => {
      setSequenceStep((prev) => {
        const next = (prev + 1) % SHOWCASE_SEQUENCE.length;
        const step = SHOWCASE_SEQUENCE[next];
        setWrapId(step.wrapId);
        setTintIndex(step.tintIndex);
        setActiveFocus(step.focus);
        return next;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [autoShowcase, motionPlaying]);

  const wrapFinish = useMemo(
    () => WRAP_FINISHES.find((w) => w.id === wrapId) ?? WRAP_FINISHES[0],
    [wrapId]
  );

  const tintShade = TINT_SHADES[tintIndex] ?? TINT_SHADES[3];
  const activeTagline =
    activeFocus === "tint" ? tintShade.tagline : wrapFinish.tagline;

  const activeSpecSummary = [
    `${tintShade.shortLabel} Tint`,
    wrapFinish.name,
    previewFrontGlass ? "Full Side Preview" : "UK-Legal Rear Setup",
  ].join(" · ");

  const fullSetupWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service:
      activeFocus === "tint"
        ? "Auto Window Tinting"
        : "Full & Roof Car Wrapping",
    tintShade: tintShade.label,
    wrapFinish: `${wrapFinish.name} (${wrapFinish.finishLabel})`,
    notes: `Configured on the ${businessName} G-Class Studio Showcase`,
  });

  const tintOnlyWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service: "Auto Window Tinting",
    tintShade: tintShade.label,
    notes: `Interested in ${tintShade.label} (${tintShade.heatRejection}% heat rejection)`,
  });

  const wrapOnlyWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service: "Full & Roof Car Wrapping",
    wrapFinish: `${wrapFinish.name} (${wrapFinish.finishLabel})`,
  });

  const glassDarkness =
    tintShade.vlt >= 70
      ? 0.08
      : tintShade.vlt >= 50
      ? 0.42
      : tintShade.vlt >= 35
      ? 0.66
      : tintShade.vlt >= 20
      ? 0.84
      : 0.96;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 6 });
  };

  return (
    <section
      id="studio-3d"
      aria-label="Interactive Mercedes G-Class Window Tinting and Wrapping Studio"
      className="relative"
    >
      {/* ==================== FULL-WIDTH ANIMATED G-WAGON HERO ==================== */}
      <div className="relative overflow-hidden border-b border-white/10 bg-[#050609]">
        {/* Editorial Hero Header Strip */}
        <div className="mx-auto max-w-7xl px-4 pb-5 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-4 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-sky-300">
                <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                {city.toUpperCase()} {postcode} · {openDaysSummary}
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Shade. Wrap.{" "}
                <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-white bg-clip-text text-transparent">
                  Transform.
                </span>
                <span className="sr-only">
                  {" "}
                  — {businessName} Car Window Tinting, Wrapping &amp; Styling in{" "}
                  {city}
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#own-car-tint"
                className="inline-flex items-center gap-2 rounded-full border border-sky-400/45 bg-sky-400/10 px-5 py-3 text-sm font-semibold text-sky-200 transition hover:bg-sky-400 hover:text-slate-950"
              >
                <Camera className="h-4 w-4" />
                Try Tint On Your Own Car
              </a>
              <a
                href={fullSetupWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                <MessageCircle className="h-4 w-4" />
                Book on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Large Photorealistic G-Wagon Showcase with Continuous Cinema 3D Glide + Light Sweep */}
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div
            onMouseEnter={() => setIsHovering(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => {
              setIsHovering(false);
              setTilt({ rx: 0, ry: 0 });
            }}
            style={{ perspective: "1200px" }}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-black shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Outer aspect-[16/9] Viewport */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
              {/* Animated 3D Camera Motion Wrapper (Image + Pixel-Locked Tint SVG move in unison!) */}
              <motion.div
                animate={
                  !motionPlaying
                    ? { scale: 1.02, x: "0%", y: "0%", rotateX: 0, rotateY: 0 }
                    : isHovering
                    ? {
                        scale: 1.07,
                        x: "0%",
                        y: "0%",
                        rotateX: tilt.rx,
                        rotateY: tilt.ry,
                      }
                    : {
                        scale: [1.04, 1.1, 1.06, 1.1, 1.04],
                        x: ["-1.6%", "1.6%", "-0.9%", "1.3%", "-1.6%"],
                        y: ["-0.6%", "0.7%", "-0.4%", "0.5%", "-0.6%"],
                        rotateY: [-3.2, 3.2, -2.0, 2.6, -3.2],
                        rotateX: [0.9, -0.7, 0.8, -0.5, 0.9],
                      }
                }
                transition={
                  isHovering || !motionPlaying
                    ? { type: "spring", stiffness: 120, damping: 20 }
                    : {
                        duration: 14,
                        ease: "easeInOut",
                        repeat: Infinity,
                      }
                }
                style={{ transformStyle: "preserve-3d" }}
                className="relative h-full w-full will-change-transform"
              >
                {/* Stacked Pixel-Aligned G-Wagon Finishes for Smooth Crossfade */}
                {WRAP_FINISHES.map((finish) => {
                  const isActive = finish.id === wrapFinish.id;
                  return (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={finish.id}
                      src={finish.gwagonImage}
                      alt={`Mercedes-AMG G-Class in ${finish.name} ${finish.finishLabel} with ${tintShade.label} window tint at MODZ STOP LTD Derby`}
                      loading={finish.id === "obsidian-gloss" ? "eager" : "lazy"}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                        isActive ? "opacity-100" : "pointer-events-none opacity-0"
                      }`}
                    />
                  );
                })}

                {/* Pixel-Locked Ceramic Window Tint & Glowing Cyan Laser Outline Overlay */}
                <svg
                  viewBox="0 0 1000 562.5"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id="gwagonGlassSheen"
                      x1="0"
                      y1="0"
                      x2="0.2"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.24" />
                      <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </linearGradient>
                    <filter id="cyanLaserGlow">
                      <feGaussianBlur stdDeviation="2.4" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {GWAGON_REAR_WINDOWS.map((d, idx) => (
                    <g key={idx}>
                      <path
                        d={d}
                        fill="#04070d"
                        fillOpacity={glassDarkness}
                        style={{ transition: "fill-opacity 400ms ease" }}
                      />
                      <path
                        d={d}
                        fill="url(#gwagonGlassSheen)"
                        fillOpacity={Math.min(1, glassDarkness + 0.15)}
                      />
                      {showGlassOutline ? (
                        <motion.path
                          d={d}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2.4"
                          strokeLinejoin="round"
                          filter="url(#cyanLaserGlow)"
                          animate={
                            motionPlaying
                              ? {
                                  strokeOpacity:
                                    activeFocus === "tint"
                                      ? [0.55, 1, 0.55]
                                      : [0.22, 0.5, 0.22],
                                }
                              : { strokeOpacity: activeFocus === "tint" ? 0.9 : 0.35 }
                          }
                          transition={{
                            duration: 2.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                      ) : null}
                    </g>
                  ))}

                  <g>
                    <path
                      d={GWAGON_FRONT_WINDOW}
                      fill="#04070d"
                      fillOpacity={previewFrontGlass ? glassDarkness : 0.08}
                      style={{ transition: "fill-opacity 400ms ease" }}
                    />
                    {previewFrontGlass ? (
                      <path d={GWAGON_FRONT_WINDOW} fill="url(#gwagonGlassSheen)" />
                    ) : null}
                    {showGlassOutline && previewFrontGlass ? (
                      <path
                        d={GWAGON_FRONT_WINDOW}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                        strokeOpacity="0.8"
                        filter="url(#cyanLaserGlow)"
                      />
                    ) : null}
                  </g>
                </svg>

                {/* Animated Overhead Studio Light Reflection Sweep */}
                {motionPlaying ? (
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ["-130%", "230%"] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      repeatDelay: 2.2,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-sky-100/[0.11] to-transparent blur-xl"
                  />
                ) : null}
              </motion.div>

              {/* Subtle Bottom Vignette for Crisp HUD Readability */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

              {/* Top-Left Live HUD Callout */}
              <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-6 sm:top-6">
                <div className="studio-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-semibold text-sky-300 sm:text-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
                  {activeFocus === "tint"
                    ? `G-CLASS TINT · ${tintShade.shortLabel}`
                    : `${wrapFinish.name.toUpperCase()} · ${wrapFinish.finishLabel.toUpperCase()}`}
                </div>
                <p className="mt-2 font-display text-xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-3xl lg:text-4xl">
                  {activeTagline}
                </p>
              </div>

              {/* Top-Right Live Motion & Laser Outline Controls */}
              <div className="absolute right-3 top-3 z-20 flex flex-wrap items-center justify-end gap-2 sm:right-6 sm:top-6">
                <button
                  type="button"
                  onClick={() => {
                    const next = !motionPlaying;
                    setMotionPlaying(next);
                    if (next) setAutoShowcase(true);
                  }}
                  className="studio-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-slate-100 transition hover:border-sky-400/60 hover:text-sky-200"
                >
                  {motionPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-sky-400" />
                      <span>{autoShowcase ? "Live Reel: ON" : "Motion: ON"}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-sky-400" />
                      <span>Play Motion</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowGlassOutline((v) => !v)}
                  className="studio-glass hidden items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-xs font-medium text-slate-100 transition hover:border-sky-400/60 hover:text-sky-200 sm:inline-flex"
                >
                  <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                  {showGlassOutline ? "Laser Outline: ON" : "Laser Outline: OFF"}
                </button>
              </div>

              {/* Showcase Step Progress Dots */}
              {autoShowcase && motionPlaying ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 hidden justify-center gap-1.5 md:flex">
                  {SHOWCASE_SEQUENCE.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        idx === sequenceStep
                          ? "w-7 bg-sky-400 shadow-[0_0_8px_#38bdf8]"
                          : "w-2 bg-white/25"
                      }`}
                    />
                  ))}
                </div>
              ) : null}

              {/* Bottom Floating Studio Spec Bar */}
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 hidden justify-center md:flex">
                <div className="studio-glass pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-4 rounded-full px-6 py-3">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-sky-400">
                      Live Studio Spec
                    </p>
                    <p className="text-sm font-semibold text-white">
                      {activeSpecSummary}
                    </p>
                  </div>
                  <a
                    href={fullSetupWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cyan-ring inline-flex shrink-0 items-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Book This Setup
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== LARGE, CLEAR CONFIGURATOR DECK ==================== */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* PANEL 1: "TRY IT ON." REAL G-WAGON WRAP SWITCHER */}
          <div className="studio-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5 text-sky-400" />
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Try it on.
                  </h2>
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs font-semibold text-sky-300 sm:text-sm">
                  {wrapFinish.name} · {wrapFinish.finishLabel}
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-300 sm:text-base">
                Tap any finish below to switch the Mercedes G-Class wrap colour live.
              </p>

              {/* Big Tactile Swatch Grid with Visible Labels */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {WRAP_FINISHES.map((finish) => {
                  const selected = finish.id === wrapFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => {
                        setAutoShowcase(false);
                        setWrapId(finish.id);
                        setActiveFocus("wrap");
                      }}
                      className={`group flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                        selected
                          ? "border-sky-400 bg-sky-400/15 ring-2 ring-sky-400/40"
                          : "border-white/10 bg-white/[0.03] hover:border-white/30"
                      }`}
                    >
                      <span
                        className="flex h-12 w-full items-center justify-center rounded-xl border border-white/20"
                        style={{ background: finish.swatchGradient }}
                      >
                        {selected ? (
                          <Check className="h-5 w-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]" />
                        ) : null}
                      </span>
                      <span className="mt-2 text-xs font-semibold text-white">
                        {finish.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-2">
              <a
                href={wrapOnlyWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-sky-400/45 bg-sky-400/15 px-6 py-3.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-400 hover:text-slate-950"
              >
                <MessageCircle className="h-4 w-4" />
                Quote {wrapFinish.name} Wrap on WhatsApp
              </a>
            </div>
          </div>

          {/* PANEL 2: "FIND YOUR SHADE." LIVE G-WAGON TINT SIMULATOR */}
          <div className="studio-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sun className="h-5 w-5 text-sky-400" />
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Find your shade.
                  </h2>
                </div>
                <span className="rounded-full border border-sky-400/40 bg-sky-400/15 px-3.5 py-1.5 font-mono text-sm font-bold text-sky-300">
                  {tintShade.vlt}% VLT
                </span>
              </div>

              <div className="mt-5">
                <input
                  type="range"
                  min={0}
                  max={TINT_SHADES.length - 1}
                  step={1}
                  value={tintIndex}
                  aria-label="Select window tint shade percentage"
                  onChange={(e) => {
                    setAutoShowcase(false);
                    setTintIndex(Number(e.target.value));
                    setActiveFocus("tint");
                  }}
                  className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400"
                />
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {TINT_SHADES.map((shade, idx) => {
                    const active = idx === tintIndex;
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        onClick={() => {
                          setAutoShowcase(false);
                          setTintIndex(idx);
                          setActiveFocus("tint");
                        }}
                        className={`rounded-xl border py-2.5 text-center font-mono text-xs font-bold transition sm:text-sm ${
                          active
                            ? "border-sky-400 bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)]"
                            : "border-white/15 bg-white/5 text-slate-200 hover:border-white/30"
                        }`}
                      >
                        {shade.vlt}%
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Front + Rear UK Legal Toggle */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
                <span className="text-xs font-medium text-slate-200 sm:text-sm">
                  Front Side Glass Preview
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAutoShowcase(false);
                    setPreviewFrontGlass((v) => !v);
                    setActiveFocus("tint");
                  }}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                    previewFrontGlass
                      ? "bg-sky-400 text-slate-950"
                      : "bg-white/10 text-slate-200"
                  }`}
                >
                  {previewFrontGlass ? "FULL SIDE ON" : "UK-LEGAL REAR ONLY"}
                </button>
              </div>

              {/* Clear Readable Telemetry */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Flame className="h-4 w-4 text-sky-400" />
                    Heat
                  </span>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {tintShade.heatRejection}%
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-sky-400" />
                    UV Block
                  </span>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {tintShade.uvBlock}%
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5">
                  <span className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Eye className="h-4 w-4 text-sky-400" />
                    Privacy
                  </span>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className={`h-2.5 w-2.5 rounded-full ${
                          dot <= tintShade.privacyLevel
                            ? "bg-sky-400 shadow-[0_0_8px_#38bdf8]"
                            : "bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-3.5 flex items-center gap-2 text-xs text-slate-300 sm:text-sm">
                <ShieldCheck className="h-4 w-4 shrink-0 text-sky-400" />
                UK Road-Legal Guide: {tintShade.ukLegalNote}
              </p>
            </div>

            <div className="mt-6 pt-2">
              <a
                href={tintOnlyWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                <MessageCircle className="h-4 w-4" />
                Book {tintShade.label} Tint on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
