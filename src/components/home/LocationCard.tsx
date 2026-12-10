"use client";

import { useState } from "react";
import {
  ChevronDown,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { useBookingModal } from "@/components/booking/BookingModalContext";
import type { ParsedBusinessSettings } from "@/lib/types";

interface LocationCardProps {
  settings: ParsedBusinessSettings;
}

export function LocationCard({ settings }: LocationCardProps) {
  const [showFullHours, setShowFullHours] = useState(false);
  const { openBooking } = useBookingModal();

  return (
    <div className="studio-glass flex flex-col justify-between rounded-3xl p-6 sm:p-7">
      <div>
        {/* Live Open Status Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
          {settings.openDaysSummary}
        </div>

        <h3 className="mt-4 font-display text-2xl font-bold text-white">
          {settings.businessName}
        </h3>

        <div className="mt-4 space-y-3 text-sm text-slate-300">
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <span>
              {settings.fullAddress}
              <span className="block text-xs text-slate-400">
                Serving {settings.city} &amp; {settings.region}
              </span>
            </span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-sky-400" />
            <a
              href={`tel:${settings.phoneE164}`}
              className="font-mono text-white hover:text-sky-300"
            >
              {settings.phoneDisplay}
            </a>
          </p>
        </div>

        {/* Collapsible 7-Day Hours Drawer (keeps layout clean!) */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setShowFullHours((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-medium text-slate-300 transition hover:text-sky-300"
          >
            <span className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.16em]">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              7-Day Schedule
            </span>
            <ChevronDown
              className={`h-4 w-4 text-sky-400 transition-transform ${
                showFullHours ? "rotate-180" : ""
              }`}
            />
          </button>

          {showFullHours ? (
            <dl className="mt-3 space-y-1.5 text-xs">
              {settings.openingHours.map((h) => (
                <div
                  key={h.day}
                  className="flex items-center justify-between border-b border-white/5 pb-1"
                >
                  <dt className="text-slate-400">{h.day}</dt>
                  <dd className="font-mono text-white">
                    {h.closed ? "Closed" : `${h.open} – ${h.close}`}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => openBooking()}
          className="cyan-ring inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 px-5 py-3 text-xs font-semibold text-slate-950 transition hover:bg-sky-300"
        >
          <MessageCircle className="h-4 w-4" />
          Book Appointment on WhatsApp
        </button>
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={settings.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition hover:border-white/30"
          >
            Directions
            <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
          </a>
          <a
            href={`tel:${settings.phoneE164}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 font-mono text-xs font-medium text-white transition hover:border-white/30"
          >
            <Phone className="h-3.5 w-3.5 text-sky-400" />
            Call
          </a>
        </div>
      </div>
    </div>
  );
}
