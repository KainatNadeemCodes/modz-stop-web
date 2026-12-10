"use client";

import type {
  TintShadeOption,
  VehicleStyleId,
  WrapFinishOption,
} from "@/lib/studio-config";

interface StudioFallbackPreviewProps {
  vehicleStyle: VehicleStyleId;
  wrapFinish: WrapFinishOption;
  tintShade: TintShadeOption;
  roofWrapBlack: boolean;
  deChrome: boolean;
  highlightGlass: boolean;
  reason?: string;
}

export function StudioFallbackPreview({
  vehicleStyle,
  wrapFinish,
  tintShade,
  roofWrapBlack,
  deChrome,
  highlightGlass,
  reason,
}: StudioFallbackPreviewProps) {
  const roofColor = roofWrapBlack ? "#07090d" : wrapFinish.color;
  const trimStroke = deChrome ? "#111827" : "#e2e8f0";
  const isSuv = vehicleStyle === "suv";

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0b0f18] via-[#07090e] to-[#040507] px-6 py-10">
      {/* Overhead Studio LED Strip Reflection */}
      <div className="pointer-events-none absolute top-6 h-1.5 w-2/3 max-w-xl rounded-full bg-gradient-to-r from-transparent via-sky-200/80 to-transparent blur-[2px]" />
      <div className="pointer-events-none absolute top-0 h-56 w-[28rem] rounded-full bg-sky-400/10 blur-3xl" />

      <svg
        viewBox="0 0 800 340"
        className="relative z-10 w-full max-w-2xl drop-shadow-[0_26px_40px_rgba(0,0,0,0.85)]"
        role="img"
        aria-label={`${wrapFinish.name} ${isSuv ? "Luxury SUV" : "Executive GT"} with ${tintShade.label} window tint preview`}
      >
        <defs>
          <radialGradient id="floorGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050507" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="glassTint" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={tintShade.glassColor}
              stopOpacity={Math.min(0.98, tintShade.glassOpacity + 0.08)}
            />
            <stop
              offset="100%"
              stopColor="#020408"
              stopOpacity={tintShade.glassOpacity}
            />
          </linearGradient>
        </defs>

        {/* Reflective Floor Shadow */}
        <ellipse cx="400" cy="272" rx="305" ry="26" fill="url(#floorGlow)" />
        <ellipse cx="400" cy="268" rx="265" ry="14" fill="#000000" opacity="0.85" />

        {isSuv ? (
          <g>
            {/* Spare wheel */}
            <rect x="112" y="138" width="26" height="72" rx="10" fill={roofColor} stroke={trimStroke} strokeWidth="2" />
            {/* Main SUV body */}
            <path
              d="M140 236 L140 140 L158 76 L512 76 L565 138 L674 146 L680 236 Z"
              fill={wrapFinish.color}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
            />
            {/* Roof Wrap Cap */}
            <rect x="156" y="72" width="358" height="14" rx="5" fill={roofColor} />
            {/* Side Glass Panes */}
            <path
              d="M174 92 L268 92 L268 142 L166 142 Z M282 92 L386 92 L386 142 L282 142 Z M400 92 L505 92 L542 142 L400 142 Z"
              fill="url(#glassTint)"
              stroke={highlightGlass ? "#38bdf8" : trimStroke}
              strokeWidth={highlightGlass ? "3.2" : "2.2"}
            />
            {/* Rub Strip */}
            <line x1="150" y1="176" x2="668" y2="176" stroke={trimStroke} strokeWidth="4" />
            {/* Headlight & Taillight */}
            <circle cx="668" cy="176" r="10" fill="#e0f2fe" />
            <rect x="140" y="182" width="10" height="22" rx="3" fill="#ef4444" />
            {/* Wheels */}
            {[232, 576].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="236" r="46" fill="#0c0e12" stroke="#1e293b" strokeWidth="4" />
                <circle cx={cx} cy="236" r="30" fill="#181c25" stroke={trimStroke} strokeWidth="2.5" />
                <circle cx={cx} cy="236" r="8" fill="#38bdf8" />
              </g>
            ))}
          </g>
        ) : (
          <g>
            {/* Coupe Body */}
            <path
              d="M126 232 L138 176 L248 112 L486 112 L584 166 L684 182 L686 234 Z"
              fill={wrapFinish.color}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="2"
            />
            {/* Roof Cap */}
            <path d="M248 110 L486 110 L498 122 L236 122 Z" fill={roofColor} />
            {/* Coupe Glass */}
            <path
              d="M256 124 L378 124 L378 168 L194 168 Z M390 124 L484 124 L554 168 L390 168 Z"
              fill="url(#glassTint)"
              stroke={highlightGlass ? "#38bdf8" : trimStroke}
              strokeWidth={highlightGlass ? "3.2" : "2.2"}
            />
            {/* Splitter & Spoiler */}
            <rect x="646" y="230" width="48" height="7" rx="3" fill="#090b10" />
            <rect x="118" y="168" width="28" height="6" rx="2" fill="#090b10" />
            {/* LED Lights */}
            <rect x="652" y="188" width="32" height="7" rx="3" fill="#e0f2fe" />
            <rect x="128" y="184" width="24" height="7" rx="3" fill="#ef4444" />
            {/* Wheels */}
            {[232, 572].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="234" r="42" fill="#0c0e12" stroke="#1e293b" strokeWidth="4" />
                <circle cx={cx} cy="234" r="28" fill="#181c25" stroke={trimStroke} strokeWidth="2.5" />
                <circle cx={cx} cy="234" r="7" fill="#38bdf8" />
              </g>
            ))}
          </g>
        )}
      </svg>

      {reason ? (
        <p className="mt-2 font-mono text-[11px] text-slate-400">{reason}</p>
      ) : null}
    </div>
  );
}
