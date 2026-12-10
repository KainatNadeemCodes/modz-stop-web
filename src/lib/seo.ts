import type { Metadata } from "next";
import type {
  ParsedBusinessSettings,
  ParsedService,
  ReviewDTO,
  ServiceFaq,
  WhatsAppBookingPayload,
} from "./types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://modzstop.co.uk"
).replace(/\/+$/, "");

export function absoluteUrl(pathname: string): string {
  if (!pathname || pathname === "/") return SITE_URL;
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${clean}`;
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  payload?: WhatsAppBookingPayload
): string {
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  const lines: string[] = [
    "Hi MODZ STOP LTD, I'd like to book an appointment / request a quote:",
  ];

  if (payload?.service) lines.push(`• Service: ${payload.service}`);
  if (payload?.vehicle) lines.push(`• Vehicle: ${payload.vehicle}`);
  if (payload?.tintShade) lines.push(`• Preferred Tint Shade: ${payload.tintShade}`);
  if (payload?.wrapFinish) lines.push(`• Preferred Wrap Finish: ${payload.wrapFinish}`);
  if (payload?.preferredDate) lines.push(`• Preferred Day/Time: ${payload.preferredDate}`);
  if (payload?.notes) lines.push(`• Notes: ${payload.notes}`);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${digits}?text=${text}`;
}

export function buildLocalBusinessJsonLd(
  settings: ParsedBusinessSettings,
  services: ParsedService[],
  reviews: ReviewDTO[]
) {
  const sameAs = [
    settings.instagramUrl,
    settings.tiktokUrl,
    settings.facebookUrl,
    settings.linkedinUrl,
    settings.youtubeUrl,
  ].filter((url): url is string => Boolean(url && url.trim().length > 0));

  const openingHoursSpecification = settings.openingHours
    .filter((h) => !h.closed)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.day,
      opens: h.open,
      closes: h.close,
    }));

  const avgRating =
    reviews.length > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        )
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": `${SITE_URL}/#business`,
    name: settings.businessName,
    description: settings.description,
    url: SITE_URL,
    telephone: settings.phoneE164,
    priceRange: "££",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.streetAddress,
      addressLocality: settings.city,
      addressRegion: settings.region,
      postalCode: settings.postcode,
      addressCountry: settings.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: settings.latitude,
      longitude: settings.longitude,
    },
    areaServed: [
      { "@type": "City", name: "Derby" },
      { "@type": "AdministrativeArea", name: "Derbyshire" },
    ],
    hasMap: settings.googleMapsUrl,
    openingHoursSpecification,
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(avgRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Vehicle Styling, Tinting & Protection Services",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.summary,
          url: absoluteUrl(`/services/${service.slug}`),
          areaServed: "Derby, UK",
        },
      })),
    },
  };
}

export function buildFaqJsonLd(faqs: ServiceFaq[]) {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}): Metadata {
  const url = absoluteUrl(input.path);
  const titleConfig = input.title.toUpperCase().includes("MODZ STOP")
    ? { absolute: input.title }
    : input.title;
  return {
    title: titleConfig,
    description: input.description,
    keywords: input.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "en_GB",
      url,
      siteName: "MODZ STOP LTD",
      title: input.title,
      description: input.description,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
  };
}
