import Link from "next/link";
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Shield } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/seo";
import type { ParsedBusinessSettings, ParsedService } from "@/lib/types";

interface SiteFooterProps {
  settings: ParsedBusinessSettings;
  services: ParsedService[];
}

export function SiteFooter({ settings, services }: SiteFooterProps) {
  const socials = [
    { label: "Instagram", url: settings.instagramUrl },
    { label: "TikTok", url: settings.tiktokUrl },
    { label: "Facebook", url: settings.facebookUrl },
    { label: "LinkedIn", url: settings.linkedinUrl },
    { label: "YouTube", url: settings.youtubeUrl },
  ].filter((s): s is { label: string; url: string } => Boolean(s.url));

  const directWa = buildWhatsAppUrl(settings.whatsappNumber);

  return (
    <footer className="mt-24 border-t border-white/10 bg-[#07090e] pb-24 pt-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & NAP */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/10 font-display text-sm font-bold tracking-wider text-sky-300">
                MS
              </div>
              <span className="font-display text-lg font-bold tracking-[0.14em] text-white">
                {settings.businessName}
              </span>
            </div>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300">
              {settings.description}
            </p>

            <div className="mt-6 space-y-3 text-base text-slate-200">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                <span>{settings.fullAddress}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                <a
                  href={`tel:${settings.phoneE164}`}
                  className="font-mono hover:text-sky-300"
                >
                  {settings.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-sky-400" />
                <span>{settings.openDaysSummary}</span>
              </p>
            </div>
          </div>

          {/* Local SEO Service Links */}
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
              Derby Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="transition hover:text-sky-300"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links & Socials */}
          <div>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
              Explore &amp; Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/#studio-3d" className="transition hover:text-sky-300">
                  Interactive 3D Studio
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="transition hover:text-sky-300">
                  Work Gallery
                </Link>
              </li>
              <li>
                <a
                  href={directWa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sky-300 transition hover:text-sky-200"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Booking
                </a>
              </li>
              <li>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-sky-300"
                >
                  Google Maps Directions
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-sky-300"
                  >
                    {s.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Serving{" "}
            {settings.city} &amp; {settings.region}.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 transition hover:text-slate-300"
          >
            <Shield className="h-3 w-3" />
            Owner Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
