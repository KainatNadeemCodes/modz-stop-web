"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CircleDot,
  Contrast,
  Gauge,
  MessageCircle,
  Palette,
  Shield,
  Sparkles,
  SunDim,
} from "lucide-react";
import { useBookingModal } from "@/components/booking/BookingModalContext";
import type { ParsedService } from "@/lib/types";

interface ServiceVisualMeta {
  image: string;
  microTag: string;
  icon: React.ReactNode;
}

const SERVICE_VISUALS: Record<string, ServiceVisualMeta> = {
  "window-tinting-derby": {
    image: "/images/studio/service-tinting.jpg",
    microTag: "99% UV Block · 5% to 70% VLT",
    icon: <SunDim className="h-4 w-4 text-sky-300" />,
  },
  "car-wrapping-derby": {
    image: "/images/studio/service-wrapping.jpg",
    microTag: "Full Body & Gloss Black Roofs",
    icon: <Palette className="h-4 w-4 text-sky-300" />,
  },
  "paint-protection-film-derby": {
    image: "/images/studio/service-ppf.jpg",
    microTag: "Self-Healing Stone-Chip Armour",
    icon: <Shield className="h-4 w-4 text-sky-300" />,
  },
  "custom-body-kits-derby": {
    image: "/images/studio/service-bodykit.jpg",
    microTag: "Splitters · Diffusers · Spoilers",
    icon: <Gauge className="h-4 w-4 text-sky-300" />,
  },
  "de-chroming-derby": {
    image: "/images/studio/wrap-after.jpg",
    microTag: "Factory Stealth Black Pack",
    icon: <Contrast className="h-4 w-4 text-sky-300" />,
  },
  "de-badging-derby": {
    image: "/images/studio/service-ppf.jpg",
    microTag: "Paint-Safe Clean & Black Badges",
    icon: <Sparkles className="h-4 w-4 text-sky-300" />,
  },
  "steering-wheel-stitching-derby": {
    image: "/images/studio/service-steering.jpg",
    microTag: "Alcantara · Perforated Leather",
    icon: <CircleDot className="h-4 w-4 text-sky-300" />,
  },
};

interface ServiceBentoGridProps {
  services: ParsedService[];
}

export function ServiceBentoGrid({ services }: ServiceBentoGridProps) {
  const { openBooking } = useBookingModal();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {services.map((service, index) => {
        const visual = SERVICE_VISUALS[service.slug] ?? {
          image: "/images/studio/service-tinting.jpg",
          microTag: service.categoryLabel,
          icon: <Sparkles className="h-4 w-4 text-sky-300" />,
        };

        // Top 2 flagship services span half-width each; next 3 span 2 cols each; final 2 span 3 cols each
        const spanClass =
          index < 2
            ? "lg:col-span-3 min-h-[290px] sm:min-h-[340px]"
            : index < 5
            ? "lg:col-span-2 min-h-[250px] sm:min-h-[270px]"
            : "lg:col-span-3 min-h-[250px] sm:min-h-[270px]";

        return (
          <motion.article
            key={service.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#07090e] transition duration-300 hover:border-sky-400/50 ${spanClass}`}
          >
            {/* Full-Bleed Dark Studio Visual */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={service.heroImageUrl || visual.image}
              alt={`${service.title} in Derby by MODZ STOP LTD`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-95"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050609] via-[#050609]/60 to-[#050609]/25" />

            {/* Top Icon & Price Pill */}
            <div className="relative z-10 flex items-center justify-between gap-2 p-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 backdrop-blur-md">
                {visual.icon}
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-200">
                  {service.categoryLabel}
                </span>
              </div>
              {service.startingPrice ? (
                <span className="rounded-full border border-sky-400/30 bg-black/70 px-3 py-1 font-mono text-[11px] font-medium text-sky-300 backdrop-blur-md">
                  {service.startingPrice}
                </span>
              ) : null}
            </div>

            {/* Bottom Minimal Title & Actions */}
            <div className="relative z-10 p-5 pt-10">
              <Link href={`/services/${service.slug}`} className="block">
                <h3 className="font-display text-2xl font-bold tracking-tight text-white transition group-hover:text-sky-200 sm:text-[26px]">
                  {service.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-300">
                  {visual.microTag}
                </p>
              </Link>

              <div className="mt-4 flex items-center justify-between gap-2">
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200 transition hover:text-sky-300"
                >
                  Explore
                  <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => openBooking({ service: service.title })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-black/65 px-3.5 py-1.5 text-xs font-semibold text-sky-300 backdrop-blur-md transition hover:bg-sky-400 hover:text-slate-950"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Book
                </button>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
