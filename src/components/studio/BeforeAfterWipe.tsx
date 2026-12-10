"use client";

import React, { useRef, useState } from "react";
import { MessageCircle, MoveHorizontal, Sparkles } from "lucide-react";
import { useBookingModal } from "@/components/booking/BookingModalContext";

interface BeforeAfterWipeProps {
  beforeImage: string;
  afterImage: string;
}

export function BeforeAfterWipe({
  beforeImage,
  afterImage,
}: BeforeAfterWipeProps) {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const { openBooking } = useBookingModal();

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, pct)));
  };

  return (
    <section
      aria-label="Before and After Satin Black Wrap and Tint Transformation"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#07090e] p-5 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            Before &amp; After Wipe
          </span>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Stock to Stealth.
          </h2>
        </div>

        <button
          type="button"
          onClick={() =>
            openBooking({
              service: "Full & Roof Car Wrapping",
              wrapFinish: "Satin Black + De-Chrome + 20% Rear Tint",
            })
          }
          className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-400/40 bg-sky-400/10 px-4 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-400 hover:text-slate-950"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Quote Full Transformation
        </button>
      </div>

      {/* Interactive Split Frame */}
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          draggingRef.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative mt-6 aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-white/10 bg-black touch-none"
      >
        {/* Base Layer: Before (Factory White & Chrome) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeImage}
          alt="Factory Glacier White saloon before wrap, de-chrome, and window tinting"
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Clipped Layer: After (Satin Black Wrap + 20% Dark Tint + De-Chrome) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={afterImage}
            alt="Stealth Satin Black wrapped saloon with 20% window tint and de-chrome by MODZ STOP LTD Derby"
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Corner Labels */}
        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-sky-400/40 bg-black/75 px-3 py-1 font-mono text-[11px] font-semibold text-sky-300 backdrop-blur-md">
          SATIN BLACK + DE-CHROME + 20% TINT
        </div>
        <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[11px] text-slate-300 backdrop-blur-md">
          FACTORY STOCK
        </div>

        {/* Glowing Vertical Wipe Beam & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-sky-400 shadow-[0_0_20px_#38bdf8]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-sky-300 bg-[#05070c]/95 text-sky-300 shadow-[0_0_28px_rgba(56,189,248,0.65)]">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>
      </div>
    </section>
  );
}
