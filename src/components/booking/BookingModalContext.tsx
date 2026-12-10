"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { usePathname } from "next/navigation";
import { Calendar, Car, MessageCircle, Phone, Sparkles, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/seo";
import { TINT_SHADES, WRAP_FINISHES } from "@/lib/studio-config";
import type { ParsedBusinessSettings, ParsedService } from "@/lib/types";

export interface BookingPrefill {
  service?: string;
  vehicle?: string;
  tintShade?: string;
  wrapFinish?: string;
  notes?: string;
}

interface BookingContextValue {
  openBooking: (prefill?: BookingPrefill) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBookingModal() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBookingModal must be used inside BookingProvider");
  }
  return ctx;
}

interface BookingProviderProps {
  settings: ParsedBusinessSettings;
  services: ParsedService[];
  children: React.ReactNode;
}

export function BookingProvider({
  settings,
  services,
  children,
}: BookingProviderProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(
    services[0]?.title || "Auto Window Tinting"
  );
  const [vehicle, setVehicle] = useState("");
  const [tintShade, setTintShade] = useState("");
  const [wrapFinish, setWrapFinish] = useState("");
  const [preferredDate, setPreferredDate] = useState("This Week");
  const [notes, setNotes] = useState("");

  const openBooking = useCallback(
    (prefill?: BookingPrefill) => {
      setSelectedService(
        prefill?.service || services[0]?.title || "Auto Window Tinting"
      );
      setVehicle(prefill?.vehicle || "");
      setTintShade(prefill?.tintShade || "");
      setWrapFinish(prefill?.wrapFinish || "");
      setNotes(prefill?.notes || "");
      setIsOpen(true);
    },
    [services]
  );

  const closeBooking = useCallback(() => setIsOpen(false), []);

  const whatsAppUrl = buildWhatsAppUrl(settings.whatsappNumber, {
    service: selectedService,
    vehicle: vehicle.trim() || undefined,
    tintShade: tintShade || undefined,
    wrapFinish: wrapFinish || undefined,
    preferredDate: preferredDate.trim() || undefined,
    notes: notes.trim() || undefined,
  });

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(whatsAppUrl, "_blank", "noopener,noreferrer");
    setIsOpen(false);
  };

  return (
    <BookingContext.Provider value={{ openBooking, closeBooking }}>
      {children}

      {/* Persistent Floating Bottom WhatsApp Capsule */}
      {!isAdminRoute ? (
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 sm:bottom-5">
        <div className="studio-glass pointer-events-auto flex items-center gap-2 rounded-full p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.7)]">
          <a
            href={`tel:${settings.phoneE164}`}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Phone className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">{settings.phoneDisplay}</span>
            <span className="sm:hidden">Call</span>
          </a>
          <button
            type="button"
            onClick={() => openBooking()}
            className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Book Appointment on WhatsApp
          </button>
        </div>
      </div>
      ) : null}

      {/* Smart WhatsApp Booking Modal */}
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={closeBooking}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/15 bg-[#0b0e15] p-6 shadow-2xl sm:rounded-3xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-sky-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Instant WhatsApp Booking
                </p>
                <h2
                  id="booking-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-white"
                >
                  Book Your Appointment
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {settings.businessName} · {settings.fullAddress} ·{" "}
                  {settings.openDaysSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={closeBooking}
                aria-label="Close booking dialog"
                className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirm} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Service Required
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title} className="bg-slate-950">
                      {s.title}
                    </option>
                  ))}
                  <option
                    value="Multiple Services / Full Transformation"
                    className="bg-slate-950"
                  >
                    Multiple Services / Full Transformation
                  </option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Car className="h-3.5 w-3.5 text-sky-400" />
                    Vehicle Make &amp; Model
                  </label>
                  <input
                    type="text"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="e.g. BMW 3 Series / VW Golf"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-sky-400" />
                    Preferred Day / Time
                  </label>
                  <input
                    type="text"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    placeholder="e.g. Saturday 11am"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Tint Shade (Optional)
                  </label>
                  <select
                    value={tintShade}
                    onChange={(e) => setTintShade(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                  >
                    <option value="" className="bg-slate-950">
                      Not sure / Advise me
                    </option>
                    {TINT_SHADES.map((t) => (
                      <option key={t.id} value={t.label} className="bg-slate-950">
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Wrap Finish (Optional)
                  </label>
                  <select
                    value={wrapFinish}
                    onChange={(e) => setWrapFinish(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
                  >
                    <option value="" className="bg-slate-950">
                      None / Custom colour
                    </option>
                    {WRAP_FINISHES.map((w) => (
                      <option
                        key={w.id}
                        value={`${w.name} (${w.finishLabel})`}
                        className="bg-slate-950"
                      >
                        {w.name} ({w.finishLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any specific details (e.g. rear half only, gloss black roof + de-chrome, custom stitch colour)..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="submit"
                  className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue to WhatsApp ({settings.phoneDisplay})
                </button>
                <a
                  href={`tel:${settings.phoneE164}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-2.5 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5 text-sky-400" />
                  Prefer to call? {settings.phoneDisplay}
                </a>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </BookingContext.Provider>
  );
}

export function BookAppointmentButton({
  prefill,
  children,
  className,
}: {
  prefill?: BookingPrefill;
  children: React.ReactNode;
  className?: string;
}) {
  const { openBooking } = useBookingModal();
  return (
    <button
      type="button"
      onClick={() => openBooking(prefill)}
      className={className}
    >
      {children}
    </button>
  );
}
