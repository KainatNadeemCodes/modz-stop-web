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
    image: "/images/studio/gwagon-obsidian.jpg",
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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {services.map((service, index) => {
        const visual = SERVICE_VISUALS[service.slug] ?? {
          image: "/images/studio/gwagon-obsidian.jpg",
          microTag: service.categoryLabel,
          icon: <Sparkles className="h-4 w-4 text-sky-300" />,
        };

        const spanClass =
          index < 2
            ? "lg:col-span-3 min-h-[340px] sm:min-h-[400px]"
            : index < 5
            ? "lg:col-span-2 min-h-[300px] sm:min-h-[340px]"
            : "lg:col-span-3 min-h-[300px] sm:min-h-[340px]";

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
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050609]/95 via-[#050609]/50 to-[#050609]/20" />

            {/* Top Icon & Price Pill */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 p-5 sm:p-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/70 px-3.5 py-1.5 backdrop-blur-md">
                {visual.icon}
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-slate-100">
                  {service.categoryLabel}
                </span>
              </div>
              {service.startingPrice ? (
                <span className="rounded-full border border-sky-400/35 bg-black/75 px-3.5 py-1.5 font-mono text-xs font-semibold text-sky-300 backdrop-blur-md">
                  {service.startingPrice}
                </span>
              ) : null}
            </div>

            {/* Bottom Bold Title & Actions */}
            <div className="relative z-10 p-5 pt-12 sm:p-6">
              <Link href={`/services/${service.slug}`} className="block">
                <h3 className="font-display text-2xl font-bold tracking-tight text-white transition group-hover:text-sky-200 sm:text-3xl">
                  {service.title}
                </h3>
                <p className="mt-1.5 font-mono text-sm text-slate-200">
                  {visual.microTag}
                </p>
              </Link>

              <div className="mt-5 flex items-center justify-between gap-3">
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:text-sky-300"
                >
                  Explore Details
                  <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => openBooking({ service: service.title })}
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/45 bg-black/75 px-4 py-2 text-sm font-semibold text-sky-300 backdrop-blur-md transition hover:bg-sky-400 hover:text-slate-950"
                >
                  <MessageCircle className="h-4 w-4" />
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
