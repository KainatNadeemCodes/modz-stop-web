"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  Eye,
  Flame,
  Lock,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Unlock,
} from "lucide-react";
import {
  CAMERA_PRESETS,
  TINT_SHADES,
  VEHICLE_STYLES,
  WRAP_FINISHES,
  type CameraPresetId,
  type VehicleStyleId,
} from "@/lib/studio-config";
import { buildWhatsAppUrl } from "@/lib/seo";
import { StudioFallbackPreview } from "./StudioFallbackPreview";

const CarStudioCanvas = dynamic(
  () => import("./CarStudioCanvas").then((mod) => mod.CarStudioCanvas),
  {
    ssr: false,
    loading: () => (
      <StudioFallbackPreview
        vehicleStyle="suv"
        wrapFinish={WRAP_FINISHES[0]}
        tintShade={TINT_SHADES[3]}
        roofWrapBlack={true}
        deChrome={true}
        highlightGlass={true}
        reason="Initializing 3D Studio..."
      />
    ),
  }
);

interface InteractiveStudioSectionProps {
  whatsappNumber: string;
  businessName: string;
  city: string;
  postcode: string;
  openDaysSummary: string;
}

export function InteractiveStudioSection({
  whatsappNumber,
  businessName,
  city,
  postcode,
  openDaysSummary,
}: InteractiveStudioSectionProps) {
  const [vehicleStyle, setVehicleStyle] = useState<VehicleStyleId>("suv");
  const [wrapId, setWrapId] = useState<string>("obsidian-gloss");
  const [tintIndex, setTintIndex] = useState<number>(3); // 20% Dark Smoke
  const [roofWrapBlack, setRoofWrapBlack] = useState<boolean>(true);
  const [deChrome, setDeChrome] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("hero");
  const [activeFocus, setActiveFocus] = useState<"tint" | "wrap">("tint");
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mobileOrbitUnlocked, setMobileOrbitUnlocked] = useState<boolean>(false);
  const [turntablePlaying, setTurntablePlaying] = useState<boolean>(true);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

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
    roofWrapBlack ? "Gloss Roof" : null,
    deChrome ? "De-Chrome" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const fullSetupWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service:
      activeFocus === "tint"
        ? "Auto Window Tinting"
        : "Full / Roof Car Wrapping & Styling",
    tintShade: tintShade.label,
    wrapFinish: `${wrapFinish.name} (${wrapFinish.finishLabel})${
      roofWrapBlack ? " + Gloss Black Roof Wrap" : ""
    }${deChrome ? " + De-Chrome" : ""}`,
    notes: `Configured on the ${businessName} 3D Studio (${
      vehicleStyle === "suv" ? "SUV" : "Executive GT"
    })`,
  });

  const tintOnlyWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service: "Auto Window Tinting",
    tintShade: tintShade.label,
    notes: `Interested in ${tintShade.label} (${tintShade.heatRejection}% heat rejection)`,
  });

  const wrapOnlyWhatsAppUrl = buildWhatsAppUrl(whatsappNumber, {
    service: roofWrapBlack ? "Full & Roof Car Wrapping" : "Car Wrapping",
    wrapFinish: `${wrapFinish.name} (${wrapFinish.finishLabel})${
      roofWrapBlack ? " + Gloss Black Roof" : ""
    }${deChrome ? " + De-Chroming" : ""}`,
  });

  const interactiveOrbit = !isMobile || mobileOrbitUnlocked;

  return (
    <section
      id="studio-3d"
      aria-label="Interactive 3D Car Window Tinting and Wrapping Studio"
      className="relative"
    >
      {/* ==================== FULL-BLEED CINEMATIC 3D HERO STAGE ==================== */}
      <div className="relative overflow-hidden border-b border-white/10 bg-[#050609]">
        {/* Top Minimal Studio Control Strip */}
        <div className="relative z-20 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {/* Vehicle Switcher */}
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
              {VEHICLE_STYLES.map((style) => {
                const active = vehicleStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setVehicleStyle(style.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)]"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>

            {/* Jump to Own-Car Photo Upload */}
            <a
              href="#own-car-tint"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1.5 font-mono text-[11px] font-medium text-sky-200 transition hover:bg-sky-400/20"
            >
              <Camera className="h-3.5 w-3.5 text-sky-400" />
              Try On Your Car
            </a>
          </div>

          {/* Camera Angle Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map(
              (presetKey) => {
                const preset = CAMERA_PRESETS[presetKey];
                const active = cameraPreset === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    onClick={() => {
                      setCameraPreset(presetKey);
                      if (presetKey === "tint") setActiveFocus("tint");
                      if (presetKey === "wrap" || presetKey === "roof")
                        setActiveFocus("wrap");
                    }}
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                      active
                        ? "border-sky-400/60 bg-sky-400/15 text-sky-200"
                        : "border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* 3D Canvas Viewport */}
        <div className="relative h-[450px] w-full sm:h-[540px] lg:h-[600px]">
          <CarStudioCanvas
            vehicleStyle={vehicleStyle}
            wrapFinish={wrapFinish}
            tintShade={tintShade}
            roofWrapBlack={roofWrapBlack}
            deChrome={deChrome}
            cameraPreset={cameraPreset}
            highlightGlass={activeFocus === "tint" || cameraPreset === "tint"}
            interactiveOrbit={interactiveOrbit}
            turntablePlaying={turntablePlaying}
            isMobile={isMobile}
          />

          {/* Subtle Side Vignette for Ultra-Clean Text Contrast */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050609]/70 via-transparent to-[#050609]/40" />

          {/* Minimal Luxury Editorial Overlay */}
          <div className="pointer-events-none absolute inset-x-0 top-5 z-10 mx-auto max-w-7xl px-4 sm:top-8 sm:px-6 lg:px-8">
            <div className="flex items-start justify-between gap-4">
              <div className="max-w-lg">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                  {city.toUpperCase()} {postcode} · {openDaysSummary}
                </p>

                <h1 className="mt-3 font-display text-4xl font-bold leading-[1.02] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-5xl lg:text-6xl">
                  Shade. Wrap.{" "}
                  <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-white bg-clip-text text-transparent">
                    Transform.
                  </span>
                  <span className="sr-only">
                    {" "}
                    — {businessName} Car Window Tinting, Wrapping &amp; Styling in {city}
                  </span>
                </h1>

                <p className="mt-2 font-mono text-xs text-slate-300 sm:text-sm">
                  {activeFocus === "tint"
                    ? `${tintShade.shortLabel} Tint · ${activeTagline}`
                    : `${wrapFinish.name} · ${activeTagline}`}
                </p>
              </div>

              {/* Orbit Hint / Mobile Touch Lock */}
              <div className="pointer-events-auto shrink-0">
                {isMobile ? (
                  <button
                    type="button"
                    onClick={() => setMobileOrbitUnlocked((prev) => !prev)}
                    className={`studio-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-medium transition ${
                      mobileOrbitUnlocked
                        ? "border-sky-400/60 text-sky-200"
                        : "text-slate-300"
                    }`}
                  >
                    {mobileOrbitUnlocked ? (
                      <>
                        <Unlock className="h-3 w-3 text-sky-400" />
                        360° On
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 text-slate-400" />
                        Orbit 3D
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTurntablePlaying((v) => !v)}
                    className="studio-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
                  >
                    {turntablePlaying ? (
                      <>
                        <Pause className="h-3 w-3 text-sky-400" />
                        Drag to Orbit · Spinning
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-sky-400" />
                        Resume Spin
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Floating Studio Spec Capsule (signature tint_video.mp4 bar) */}
          <div className="pointer-events-none absolute inset-x-4 bottom-5 z-20 flex justify-center sm:bottom-7">
            <div className="studio-glass pointer-events-auto flex w-full max-w-2xl flex-col items-center justify-between gap-2.5 rounded-2xl px-4 py-2.5 sm:flex-row sm:rounded-full sm:px-5">
              <div className="text-center sm:text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400">
                  Live 3D Spec
                </p>
                <p className="text-xs font-medium text-white sm:text-sm">
                  {activeSpecSummary}
                </p>
              </div>
              <a
                href={fullSetupWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-300 sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Book This Setup on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== COMPACT SPLIT CONFIGURATOR DECK ==================== */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-2">
          {/* PANEL 1: "TRY IT ON." WRAP, ROOF & DE-CHROME */}
          <div className="studio-glass flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                    Try it on.
                  </h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-sky-300">
                  {wrapFinish.name} · {wrapFinish.finishLabel}
                </span>
              </div>

              {/* Swatch Row */}
              <div className="mt-5 grid grid-cols-7 gap-2.5">
                {WRAP_FINISHES.map((finish) => {
                  const selected = finish.id === wrapFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      aria-label={`Select ${finish.name} wrap`}
                      title={`${finish.name} (${finish.finishLabel})`}
                      onClick={() => {
                        setWrapId(finish.id);
                        setActiveFocus("wrap");
                        setCameraPreset("wrap");
                      }}
                      className={`relative flex h-11 w-full items-center justify-center rounded-xl border transition ${
                        selected
                          ? "scale-105 border-sky-400 ring-2 ring-sky-400/50"
                          : "border-white/15 hover:scale-105 hover:border-white/40"
                      }`}
                      style={{ background: finish.swatchGradient }}
                    >
                      {selected ? (
                        <Check className="h-4 w-4 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Roof & De-Chrome Switches */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setRoofWrapBlack((prev) => !prev);
                    setActiveFocus("wrap");
                    setCameraPreset("roof");
                  }}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                    roofWrapBlack
                      ? "border-sky-400/50 bg-sky-400/10"
                      : "border-white/10 bg-white/5 hover:border-white/25"
                  }`}
                >
                  <span className="text-xs font-semibold text-white">
                    Gloss Black Roof Wrap
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      roofWrapBlack
                        ? "bg-sky-400 text-slate-950"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {roofWrapBlack ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDeChrome((prev) => !prev);
                    setActiveFocus("wrap");
                    setCameraPreset("roof");
                  }}
                  className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                    deChrome
                      ? "border-sky-400/50 bg-sky-400/10"
                      : "border-white/10 bg-white/5 hover:border-white/25"
                  }`}
                >
                  <span className="text-xs font-semibold text-white">
                    De-Chrome (Black Pack)
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      deChrome
                        ? "bg-sky-400 text-slate-950"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {deChrome ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-5">
              <a
                href={wrapOnlyWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-sky-400/40 bg-sky-400/10 px-5 py-2.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-400 hover:text-slate-950"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Quote {wrapFinish.name} Wrap on WhatsApp
              </a>
            </div>
          </div>

          {/* PANEL 2: "FIND YOUR SHADE." WINDOW TINT SIMULATOR */}
          <div className="studio-glass flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-sky-400" />
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white">
                    Find your shade.
                  </h2>
                </div>
                <span className="rounded-full border border-sky-400/35 bg-sky-400/10 px-2.5 py-1 font-mono text-xs font-semibold text-sky-300">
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
                    setTintIndex(Number(e.target.value));
                    setActiveFocus("tint");
                    setCameraPreset("tint");
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-sky-400"
                />
                <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {TINT_SHADES.map((shade, idx) => {
                    const active = idx === tintIndex;
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        onClick={() => {
                          setTintIndex(idx);
                          setActiveFocus("tint");
                          setCameraPreset("tint");
                        }}
                        className={`rounded-xl border py-1.5 text-center font-mono text-[11px] font-semibold transition ${
                          active
                            ? "border-sky-400 bg-sky-400 text-slate-950"
                            : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"
                        }`}
                      >
                        {shade.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Visual Metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-black/35 px-3 py-2.5">
                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Flame className="h-3 w-3 text-sky-400" />
                    Heat
                  </span>
                  <p className="mt-0.5 font-mono text-lg font-bold text-white">
                    {tintShade.heatRejection}%
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/35 px-3 py-2.5">
                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                    <ShieldCheck className="h-3 w-3 text-sky-400" />
                    UV Block
                  </span>
                  <p className="mt-0.5 font-mono text-lg font-bold text-white">
                    {tintShade.uvBlock}%
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/35 px-3 py-2.5">
                  <span className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Eye className="h-3 w-3 text-sky-400" />
                    Privacy
                  </span>
                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className={`h-2 w-2 rounded-full ${
                          dot <= tintShade.privacyLevel
                            ? "bg-sky-400 shadow-[0_0_6px_#38bdf8]"
                            : "bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                UK Road-Legal Guide: {tintShade.ukLegalNote}
              </p>
            </div>

            <div className="mt-5">
              <a
                href={tintOnlyWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Book {tintShade.shortLabel} Tint on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
