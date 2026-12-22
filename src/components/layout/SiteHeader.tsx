"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import type { ParsedBusinessSettings } from "@/lib/types";
import { useBookingModal } from "@/components/booking/BookingModalContext";

interface SiteHeaderProps {
  settings: ParsedBusinessSettings;
}

const NAV_LINKS = [
  { href: "/#studio-3d", label: "Studio" },
  { href: "/#own-car-tint", label: "Try On Your Car" },
  { href: "/#services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/#location", label: "Location" },
];

export function SiteHeader({ settings }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openBooking } = useBookingModal();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050609]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/45 bg-sky-400/10 font-display text-sm font-bold tracking-wider text-sky-300">
            MS
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-[0.14em] text-white sm:text-lg">
              {settings.businessName}
            </p>
            <p className="font-mono text-xs text-slate-300">
              {settings.city.toUpperCase()} · {settings.postcode}
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium tracking-wide text-slate-200 transition hover:text-sky-300"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={`tel:${settings.phoneE164}`}
            className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 font-mono text-xs font-medium text-slate-100 transition hover:border-white/30 sm:inline-flex"
          >
            <Phone className="h-4 w-4 text-sky-400" />
            {settings.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={() => openBooking()}
            className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Book</span>
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex rounded-xl border border-white/15 bg-white/5 p-2.5 text-slate-100 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-white/10 bg-[#050609]/95 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3.5 py-3 text-base font-medium text-slate-100 transition hover:bg-white/5 hover:text-sky-300"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={`tel:${settings.phoneE164}`}
              className="mt-2 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-3 font-mono text-base text-white"
            >
              <Phone className="h-4 w-4 text-sky-400" />
              {settings.phoneDisplay}
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
