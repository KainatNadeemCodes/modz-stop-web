import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { LocationCard } from "@/components/home/LocationCard";
import { ServiceBentoGrid } from "@/components/home/ServiceBentoGrid";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BeforeAfterWipe } from "@/components/studio/BeforeAfterWipe";
import { InteractiveStudioSection } from "@/components/studio/InteractiveStudioSection";
import { OwnCarTintStudio } from "@/components/studio/OwnCarTintStudio";
import {
  getActiveServices,
  getBusinessSettings,
  getFeaturedReviews,
  getGalleryItems,
} from "@/lib/data";
import { buildFaqJsonLd } from "@/lib/seo";
import type { ServiceFaq } from "@/lib/types";

export const dynamic = "force-dynamic";

const HOME_FAQS: ServiceFaq[] = [
  {
    question: "Where is MODZ STOP LTD located in Derby?",
    answer:
      "We are located on Normanton Road, Derby DE23 6RH, serving customers across Derby, Derbyshire, and surrounding East Midlands areas. Tap 'Directions' on our Location section for turn-by-turn Google Maps navigation.",
  },
  {
    question: "How do I book an appointment or get a price quote?",
    answer:
      "Tap any 'Book on WhatsApp' button on our website to open WhatsApp directly with our studio line (07784 513997) with your chosen service, tint shade, or wrap finish pre-filled.",
  },
  {
    question: "What are your opening hours?",
    answer:
      "MODZ STOP LTD is open seven days a week, from 9:00 AM to 8:00 PM — making evening and weekend drop-offs easy.",
  },
  {
    question:
      "Can I combine window tinting, de-chroming, and roof wrapping in one visit?",
    answer:
      "Yes! Many Derby customers combine rear window tinting, gloss black roof wrapping, de-chroming, and de-badging in a single appointment.",
  },
];

export default async function HomePage() {
  const [settings, services, galleryItems, reviews] = await Promise.all([
    getBusinessSettings(),
    getActiveServices(),
    getGalleryItems({ limit: 6 }),
    getFeaturedReviews(),
  ]);

  const homeFaqSchema = buildFaqJsonLd(HOME_FAQS);
  const mapEmbedQuery = encodeURIComponent(
    `${settings.businessName} ${settings.fullAddress}`
  );

  return (
    <div className="min-h-screen studio-grid">
      <JsonLd data={homeFaqSchema} />
      <SiteHeader settings={settings} />

      <main>
        {/* ==================== 1. PHOTOREALISTIC G-WAGON HERO STUDIO ==================== */}
        <InteractiveStudioSection
          whatsappNumber={settings.whatsappNumber}
          businessName={settings.businessName}
          city={settings.city}
          postcode={settings.postcode}
          openDaysSummary={settings.openDaysSummary}
        />

        <div className="mx-auto max-w-7xl space-y-24 px-4 pt-14 sm:px-6 lg:px-8">
          {/* ==================== 2. CLEAR STUDIO TELEMETRY STRIP ==================== */}
          <section
            aria-label="MODZ STOP LTD Key Studio Facts"
            className="grid grid-cols-2 gap-4 lg:grid-cols-4"
          >
            <div className="studio-glass flex items-center gap-4 rounded-2xl p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/10 text-sky-300">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white sm:text-2xl">
                  99% UV
                </p>
                <p className="text-xs text-slate-300 sm:text-sm">
                  Ceramic Film Block
                </p>
              </div>
            </div>

            <div className="studio-glass flex items-center gap-4 rounded-2xl p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/10 text-sky-300">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white sm:text-2xl">
                  7 Days
                </p>
                <p className="text-xs text-slate-300 sm:text-sm">
                  09:00 – 20:00 Open
                </p>
              </div>
            </div>

            <div className="studio-glass flex items-center gap-4 rounded-2xl p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/10 text-sky-300">
                <Wrench className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white sm:text-2xl">
                  {services.length} Services
                </p>
                <p className="text-xs text-slate-300 sm:text-sm">
                  Under One Roof
                </p>
              </div>
            </div>

            <div className="studio-glass flex items-center gap-4 rounded-2xl p-5 sm:p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/10 text-sky-300">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-white sm:text-2xl">
                  {settings.postcode}
                </p>
                <p className="text-xs text-slate-300 sm:text-sm">
                  {settings.streetAddress}, {settings.city}
                </p>
              </div>
            </div>
          </section>

          {/* ==================== 3. BEFORE / AFTER SATIN BLACK WIPE ==================== */}
          <BeforeAfterWipe
            beforeImage="/images/studio/wrap-before.jpg"
            afterImage="/images/studio/wrap-after.jpg"
          />

          {/* ==================== 4. TRY TINT ON YOUR OWN CAR STUDIO ==================== */}
          <OwnCarTintStudio
            whatsappNumber={settings.whatsappNumber}
            defaultImageUrl="/images/studio/wrap-before.jpg"
          />

          {/* ==================== 5. VISUAL SERVICE BENTO GRID ==================== */}
          <section id="services">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sky-400 sm:text-sm">
                  <Sparkles className="h-4 w-4" />
                  Derby Styling &amp; Protection
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  What We Do.
                </h2>
              </div>
              <p className="font-mono text-sm text-slate-300">
                Tap any service for specs, gallery &amp; FAQs
              </p>
            </div>

            <div className="mt-8">
              <ServiceBentoGrid services={services} />
            </div>
          </section>

          {/* ==================== 6. RECENT WORK SHOWCASE ==================== */}
          <section id="gallery-preview">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400 sm:text-sm">
                  Studio Portfolio
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Recent Builds.
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:text-sky-200"
              >
                View Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8">
              <GalleryGrid
                items={galleryItems}
                services={services}
                showFilters={false}
              />
            </div>
          </section>

          {/* ==================== 7. LOCATION & SMART HOURS ==================== */}
          <section id="location">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400 sm:text-sm">
              Visit The Bay
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Find Us in {settings.city}.
            </h2>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#080a0f] lg:col-span-7">
                <iframe
                  title={`${settings.businessName} Derby Location Map`}
                  src={`https://maps.google.com/maps?q=${mapEmbedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[380px] w-full border-0 grayscale-[25%] invert-[92%] contrast-[92%] sm:h-[440px]"
                />
              </div>

              <div className="lg:col-span-5">
                <LocationCard settings={settings} />
              </div>
            </div>
          </section>

          {/* ==================== 8. VERIFIED REVIEWS ==================== */}
          {reviews.length > 0 ? (
            <section>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400 sm:text-sm">
                5.0★ Rated Studio
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Derby Drivers.
              </h2>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="studio-glass flex flex-col justify-between rounded-3xl p-6 sm:p-7"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm tracking-widest text-sky-300">
                          {"★".repeat(review.rating)}
                        </span>
                        {review.vehicle ? (
                          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200">
                            {review.vehicle}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-4 text-base leading-relaxed text-slate-200">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="text-sm font-semibold text-white">
                        {review.authorName}
                      </span>
                      {review.serviceTag ? (
                        <span className="font-mono text-xs text-sky-400">
                          {review.serviceTag}
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {/* ==================== 9. COMPACT COLLAPSED FAQS ==================== */}
          <section>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400 sm:text-sm">
              Quick Answers
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              FAQs.
            </h2>
            <div className="mt-6">
              <FaqAccordion faqs={HOME_FAQS} />
            </div>
          </section>
        </div>
      </main>

      <SiteFooter settings={settings} services={services} />
    </div>
  );
}
