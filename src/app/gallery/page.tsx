import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { BookAppointmentButton } from "@/components/booking/BookingModalContext";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  getActiveServices,
  getBusinessSettings,
  getGalleryItems,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Car Window Tinting & Wrapping Gallery in Derby",
  description:
    "Explore real vehicle transformations from MODZ STOP LTD in Derby — window tinting, car wrapping, roof wraps, de-chroming, PPF, custom body kits, and bespoke steering wheel stitching.",
  path: "/gallery",
  keywords: [
    "car tinting photos Derby",
    "car wrapping gallery Derby",
    "MODZ STOP LTD gallery",
    "de-chroming before after Derby",
  ],
});

export default async function GalleryPage() {
  const [settings, services, items] = await Promise.all([
    getBusinessSettings(),
    getActiveServices(),
    getGalleryItems(),
  ]);

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Gallery", path: "/gallery" },
  ]);

  return (
    <div className="min-h-screen studio-grid">
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader settings={settings} />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Studio Home
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              Derby Transformation Portfolio
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Recent Studio Work
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse tinted glass finishes, full and roof vinyl wraps, stealth de-chrome black packs, body kits, and hand-stitched steering wheels completed at our Normanton Road, Derby studio.
            </p>
          </div>

          <BookAppointmentButton className="cyan-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-xs font-semibold text-slate-950 transition hover:bg-sky-300">
            <MessageCircle className="h-4 w-4" />
            Book Your Transformation
          </BookAppointmentButton>
        </div>

        <div className="mt-10">
          <GalleryGrid items={items} services={services} showFilters />
        </div>
      </main>

      <SiteFooter settings={settings} services={services} />
    </div>
  );
}
