export type VehicleStyleId = "coupe" | "suv";

export type CameraPresetId = "hero" | "tint" | "wrap" | "roof";

export interface WrapFinishOption {
  id: string;
  name: string;
  finishLabel: string;
  tagline: string;
  color: string;
  swatchGradient: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  sheenColor?: string;
}

export interface TintShadeOption {
  id: string;
  vlt: number;
  label: string;
  shortLabel: string;
  tagline: string;
  heatRejection: number;
  uvBlock: number;
  privacyLevel: 1 | 2 | 3 | 4 | 5;
  ukLegalNote: string;
  frontLegal: boolean;
  glassOpacity: number;
  glassColor: string;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CUSTOM_CAR_GLB_URL =
  process.env.NEXT_PUBLIC_CUSTOM_CAR_GLB?.trim() || "";

export const VEHICLE_STYLES: Array<{
  id: VehicleStyleId;
  label: string;
  subtitle: string;
}> = [
  { id: "suv", label: "Luxury SUV", subtitle: "G-Class / Range Rover profile" },
  { id: "coupe", label: "Executive GT", subtitle: "Saloon / Sport Coupe profile" },
];

export const WRAP_FINISHES: WrapFinishOption[] = [
  {
    id: "obsidian-gloss",
    name: "Obsidian Black",
    finishLabel: "Mirror Gloss",
    tagline: "Deep showroom reflection.",
    color: "#0b0d12",
    swatchGradient: "linear-gradient(135deg, #1f2430 0%, #050608 100%)",
    metalness: 0.55,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  },
  {
    id: "satin-black",
    name: "Satin Black",
    finishLabel: "Stealth Satin",
    tagline: "Stealth presence. Zero glare.",
    color: "#1b1f27",
    swatchGradient: "linear-gradient(135deg, #323846 0%, #111318 100%)",
    metalness: 0.35,
    roughness: 0.46,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
  },
  {
    id: "candy-red",
    name: "Candy Red",
    finishLabel: "Gloss Metallic",
    tagline: "Loud on purpose.",
    color: "#a80d1d",
    swatchGradient: "linear-gradient(135deg, #ef4444 0%, #7f0915 100%)",
    metalness: 0.68,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  },
  {
    id: "midnight-purple",
    name: "Midnight Purple",
    finishLabel: "Colour Shift",
    tagline: "A different colour from every angle.",
    color: "#33146e",
    swatchGradient: "linear-gradient(135deg, #6366f1 0%, #2e1065 55%, #0f172a 100%)",
    metalness: 0.82,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    sheenColor: "#38bdf8",
  },
  {
    id: "nardo-grey",
    name: "Nardo Grey",
    finishLabel: "OEM+ Gloss",
    tagline: "Clean motorsport heritage.",
    color: "#767d87",
    swatchGradient: "linear-gradient(135deg, #9ca3af 0%, #525866 100%)",
    metalness: 0.22,
    roughness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  },
  {
    id: "glacier-white",
    name: "Glacier White",
    finishLabel: "Pearl Gloss",
    tagline: "Crisp contrast with dark glass.",
    color: "#e6ecf5",
    swatchGradient: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)",
    metalness: 0.18,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
  },
  {
    id: "racing-emerald",
    name: "British Emerald",
    finishLabel: "Deep Metallic",
    tagline: "Bespoke performance gloss.",
    color: "#094735",
    swatchGradient: "linear-gradient(135deg, #10b981 0%, #064e3b 60%, #022c22 100%)",
    metalness: 0.72,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  },
];

export const TINT_SHADES: TintShadeOption[] = [
  {
    id: "clear-70",
    vlt: 70,
    label: "Clear UV 70%",
    shortLabel: "Clear 70%",
    tagline: "Cut for your exact glass.",
    heatRejection: 32,
    uvBlock: 99,
    privacyLevel: 1,
    ukLegalNote: "UK legal for front side windows (≥70% VLT) & rear glass",
    frontLegal: true,
    glassOpacity: 0.34,
    glassColor: "#7dd3fc",
  },
  {
    id: "light-50",
    vlt: 50,
    label: "Light Smoke 50%",
    shortLabel: "50%",
    tagline: "Cooler. Still clear.",
    heatRejection: 48,
    uvBlock: 99,
    privacyLevel: 2,
    ukLegalNote: "UK legal for rear passenger & rear windscreen glass",
    frontLegal: false,
    glassOpacity: 0.56,
    glassColor: "#334155",
  },
  {
    id: "medium-35",
    vlt: 35,
    label: "Medium Smoke 35%",
    shortLabel: "35%",
    tagline: "OEM factory privacy feel.",
    heatRejection: 60,
    uvBlock: 99,
    privacyLevel: 3,
    ukLegalNote: "UK legal for rear passenger & rear windscreen glass",
    frontLegal: false,
    glassOpacity: 0.74,
    glassColor: "#1e293b",
  },
  {
    id: "dark-20",
    vlt: 20,
    label: "Dark Smoke 20%",
    shortLabel: "20%",
    tagline: "The one everyone asks for.",
    heatRejection: 70,
    uvBlock: 99,
    privacyLevel: 4,
    ukLegalNote: "UK legal for rear passenger & rear windscreen glass",
    frontLegal: false,
    glassOpacity: 0.88,
    glassColor: "#0c111b",
  },
  {
    id: "limo-5",
    vlt: 5,
    label: "Limo Black 5%",
    shortLabel: "5% Limo",
    tagline: "Maximum privacy. Stealth look.",
    heatRejection: 78,
    uvBlock: 99,
    privacyLevel: 5,
    ukLegalNote: "UK legal for rear passenger & rear windscreen glass",
    frontLegal: false,
    glassOpacity: 0.97,
    glassColor: "#030407",
  },
];

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    id: "hero",
    label: "Studio 3/4",
    position: [4.6, 1.85, 4.9],
    target: [0, 0.55, 0],
  },
  tint: {
    id: "tint",
    label: "Glass & Tint",
    position: [0.35, 1.45, 5.4],
    target: [-0.15, 0.85, 0],
  },
  wrap: {
    id: "wrap",
    label: "Wrap & Aero",
    position: [4.9, 1.25, 3.3],
    target: [0.1, 0.45, 0],
  },
  roof: {
    id: "roof",
    label: "Roof & Trim",
    position: [-3.9, 2.75, 4.2],
    target: [0, 0.75, 0],
  },
};
