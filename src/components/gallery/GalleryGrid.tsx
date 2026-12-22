"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, MessageCircle, X } from "lucide-react";
import type { GalleryItemDTO, ParsedService } from "@/lib/types";
import { useBookingModal } from "@/components/booking/BookingModalContext";

interface GalleryGridProps {
  items: GalleryItemDTO[];
  services: ParsedService[];
  initialCategory?: string;
  showFilters?: boolean;
}

export function GalleryGrid({
  items,
  services,
  initialCategory = "all",
  showFilters = true,
}: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { openBooking } = useBookingModal();

  const serviceNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of services) {
      map.set(s.slug, s.shortTitle);
    }
    return map;
  }, [services]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return items;
    return items.filter((item) => item.serviceSlug === activeCategory);
  }, [items, activeCategory]);

  const activeItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  return (
    <div>
      {showFilters ? (
        <div className="mb-8 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setLightboxIndex(null);
            }}
            className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
              activeCategory === "all"
                ? "border-sky-400 bg-sky-400 text-slate-950"
                : "border-white/15 bg-white/5 text-slate-200 hover:border-white/30 hover:text-white"
            }`}
          >
            All Work ({items.length})
          </button>
          {services.map((service) => {
            const count = items.filter(
              (i) => i.serviceSlug === service.slug
            ).length;
            const active = activeCategory === service.slug;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => {
                  setActiveCategory(service.slug);
                  setLightboxIndex(null);
                }}
                className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "border-sky-400 bg-sky-400 text-slate-950"
                    : "border-white/15 bg-white/5 text-slate-200 hover:border-white/30 hover:text-white"
                }`}
              >
                {service.shortTitle}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
      ) : null}

      {filteredItems.length === 0 ? (
        <div className="studio-glass rounded-3xl p-10 text-center">
          <p className="font-display text-xl font-semibold text-white">
            New transformations coming soon in this category
          </p>
          <p className="mt-2 text-base text-slate-300">
            Message us on WhatsApp for recent examples and a custom quote for your vehicle.
          </p>
          <button
            type="button"
            onClick={() =>
              openBooking({
                service: serviceNameMap.get(activeCategory) || undefined,
              })
            }
            className="cyan-ring mt-5 inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            <MessageCircle className="h-4 w-4" />
            Request Photos &amp; Quote on WhatsApp
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredItems.map((item, idx) => (
            <article
              key={item.id}
              className="studio-glass group overflow-hidden rounded-3xl transition hover:border-sky-400/45"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-[#06080c] text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.altText}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                {item.specBadge ? (
                  <span className="absolute left-4 top-4 rounded-full border border-sky-400/40 bg-black/75 px-3.5 py-1.5 font-mono text-xs font-semibold text-sky-300 backdrop-blur-md">
                    {item.specBadge}
                  </span>
                ) : null}
                <span className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-black/70 p-2.5 text-slate-100 opacity-90 transition group-hover:border-sky-400/60 group-hover:text-sky-300">
                  <Expand className="h-4 w-4" />
                </span>
              </button>

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
                    {serviceNameMap.get(item.serviceSlug) || item.serviceSlug}
                  </span>
                  <span className="font-mono text-xs text-slate-300">
                    {item.vehicleModel}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
                  {item.title}
                </h3>
                {item.caption ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {item.caption}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activeItem && lightboxIndex !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#090c12] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 z-20 rounded-full border border-white/20 bg-black/75 p-2.5 text-slate-100 transition hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.imageUrl}
                alt={activeItem.altText}
                className="h-full w-full object-contain"
              />
              {filteredItems.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) %
                          filteredItems.length
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-3 text-white hover:border-sky-400/60"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex + 1) % filteredItems.length
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-3 text-white hover:border-sky-400/60"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              ) : null}
            </div>

            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-medium text-sky-400">
                    {activeItem.vehicleModel}
                  </span>
                  {activeItem.specBadge ? (
                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200">
                      {activeItem.specBadge}
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
                  {activeItem.title}
                </h3>
                {activeItem.caption ? (
                  <p className="mt-1.5 text-sm text-slate-300 sm:text-base">
                    {activeItem.caption}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  openBooking({
                    service:
                      serviceNameMap.get(activeItem.serviceSlug) ||
                      activeItem.title,
                    vehicle: activeItem.vehicleModel,
                    notes: `Inspired by gallery build: ${activeItem.title}${
                      activeItem.specBadge ? ` (${activeItem.specBadge})` : ""
                    }`,
                  });
                }}
                className="cyan-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                <MessageCircle className="h-4 w-4" />
                Book This Look on WhatsApp
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
