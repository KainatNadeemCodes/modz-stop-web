import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Sparkles,
  Tag,
} from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { BookAppointmentButton } from "@/components/booking/BookingModalContext";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import {
  getActiveServices,
  getBusinessSettings,
  getGalleryItems,
  getServiceBySlug,
} from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildWhatsAppUrl,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) {
    return buildPageMetadata({
      title: "Service Not Found",
      description: "MODZ STOP LTD vehicle styling services in Derby.",
      path: `/services/${slug}`,
    });
  }

  return buildPageMetadata({
    title: service.seoTitle,
    description: service.seoDescription,
    path: `/services/${service.slug}`,
    keywords: [
      `${service.title} Derby`,
      `${service.shortTitle} Derby DE23`,
      `${service.shortTitle} Derbyshire`,
      "MODZ STOP LTD",
    ],
  });
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;

  const [service, settings, allServices, galleryItems] = await Promise.all([
    getServiceBySlug(slug),
    getBusinessSettings(),
    getActiveServices(),
    getGalleryItems({ serviceSlug: slug }),
  ]);

  if (!service) {
    notFound();
  }

  const otherServices = allServices.filter((s) => s.slug !== service.slug);
  const directWhatsAppUrl = buildWhatsAppUrl(settings.whatsappNumber, {
    service: service.title,
  });

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/#services" },
    { name: service.title, path: `/services/${service.slug}` },
  ]);
  const faqSchema = buildFaqJsonLd(service.faqs);

  const supports3DPreview = [
    "window-tinting-derby",
    "car-wrapping-derby",
    "de-chroming-derby",
  ].includes(service.slug);

  return (
    <div className="min-h-screen studio-grid">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <SiteHeader settings={settings} />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-sky-300">
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <span>/</span>
          <Link href="/#services" className="hover:text-sky-300">
            Services
          </Link>
          <span>/</span>
          <span className="text-sky-300">{service.shortTitle}</span>
        </nav>

        {/* Service Hero */}
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/90 via-studio to-obsidian p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl" />

          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-3.5 py-1 font-mono text-xs text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              {service.categoryLabel.toUpperCase()} · DERBY, UK
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {service.title} in{" "}
              <span className="text-sky-300">{settings.city}</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              {service.description}
            </p>

            {/* Quick Spec Badges */}
            <div className="mt-6 flex flex-wrap gap-3">
              {service.startingPrice ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-white">
                  <Tag className="h-3.5 w-3.5 text-sky-400" />
                  {service.startingPrice}
                </div>
              ) : null}
              {service.turnaround ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-white">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  Turnaround: {service.turnaround}
                </div>
              ) : null}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-slate-200">
                <MapPin className="h-3.5 w-3.5 text-sky-400" />
                {settings.fullAddress}
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <BookAppointmentButton
                prefill={{ service: service.title }}
                className="cyan-ring inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                <MessageCircle className="h-4 w-4" />
                Book {service.shortTitle} on WhatsApp
              </BookAppointmentButton>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
              >
                Quick Direct WhatsApp Chat
              </a>

              {supports3DPreview ? (
                <Link
                  href="/#studio-3d"
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-400/10 px-5 py-3.5 text-sm font-medium text-sky-200 transition hover:bg-sky-400/20"
                >
                  Preview in 3D Studio
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </div>
        </section>

        {/* Highlights Grid */}
        {service.highlights.length > 0 ? (
          <section className="mt-14">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
              Studio Standard
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              What&apos;s Included with {service.title}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.highlights.map((highlight) => (
                <div
                  key={highlight}
                  className="studio-glass flex items-start gap-3.5 rounded-2xl p-5"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                  <p className="text-sm leading-relaxed text-slate-200">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Service-Filtered Gallery */}
        <section className="mt-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
                Recent Examples
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                {service.shortTitle} Showcase
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200"
            >
              View Full Gallery
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6">
            <GalleryGrid
              items={galleryItems}
              services={allServices}
              initialCategory={service.slug}
              showFilters={false}
            />
          </div>
        </section>

        {/* Service FAQs */}
        {service.faqs.length > 0 ? (
          <section className="mt-16">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
              Common Questions
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {service.shortTitle} FAQs — Derby
            </h2>
            <div className="mt-6">
              <FaqAccordion faqs={service.faqs} />
            </div>
          </section>
        ) : null}

        {/* Internal Cross-Links to Other Derby Services */}
        <section className="mt-16 border-t border-white/10 pt-14">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400">
            Explore More Transformations
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">
            Other Services at {settings.businessName}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {otherServices.map((other) => (
              <Link
                key={other.id}
                href={`/services/${other.slug}`}
                className="studio-glass group flex items-center justify-between rounded-2xl p-5 transition hover:border-sky-400/40"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                    {other.categoryLabel}
                  </span>
                  <h3 className="mt-1 font-display text-base font-semibold text-white group-hover:text-sky-200">
                    {other.title}
                  </h3>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-sky-300" />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} services={allServices} />
    </div>
  );
}
