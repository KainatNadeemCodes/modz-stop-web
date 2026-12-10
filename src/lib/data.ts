import { dbAll, dbGet } from "./db";
import type {
  GalleryItemDTO,
  OpeningHourEntry,
  ParsedBusinessSettings,
  ParsedService,
  ReviewDTO,
  ServiceFaq,
} from "./types";

const FALLBACK_HOURS: OpeningHourEntry[] = [
  { day: "Monday", open: "09:00", close: "20:00", closed: false },
  { day: "Tuesday", open: "09:00", close: "20:00", closed: false },
  { day: "Wednesday", open: "09:00", close: "20:00", closed: false },
  { day: "Thursday", open: "09:00", close: "20:00", closed: false },
  { day: "Friday", open: "09:00", close: "20:00", closed: false },
  { day: "Saturday", open: "09:00", close: "20:00", closed: false },
  { day: "Sunday", open: "09:00", close: "20:00", closed: false },
];

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const FALLBACK_SETTINGS: ParsedBusinessSettings = {
  id: "default",
  businessName: "MODZ STOP LTD",
  tagline: "Precision Vehicle Transformations in Derby",
  description:
    "Based in Derby, MODZ STOP LTD is your premier destination for vehicle transformations. We specialize in expert window tinting, full and roof car wrapping, custom body kits, de-chroming, de-badging, bespoke steering wheel stitching, and paint protection film. Open seven days a week, from 9 am to 8 pm, we deliver high-quality finishes to elevate your car's style and protection.",
  streetAddress: "Normanton Road",
  city: "Derby",
  region: "Derbyshire",
  postcode: "DE23 6RH",
  country: "GB",
  fullAddress: "Normanton Road, Derby DE23 6RH",
  phoneDisplay: "07784 513997",
  phoneE164: "+447784513997",
  whatsappNumber: "447784513997",
  email: null,
  openingHours: FALLBACK_HOURS,
  openDaysSummary: "Open 7 Days · 9:00 AM – 8:00 PM",
  latitude: 52.9102,
  longitude: -1.4836,
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=MODZ+STOP+LTD+Normanton+Road+Derby+DE23+6RH",
  googleReviewUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  facebookUrl: null,
  linkedinUrl: null,
  youtubeUrl: null,
  announcementText: "Open 7 Days a Week (9 AM – 8 PM) · Instant Quotes via WhatsApp",
  announcementActive: true,
};

interface BusinessSettingsRow {
  id: string;
  business_name: string;
  tagline: string;
  description: string;
  street_address: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  phone_display: string;
  phone_e164: string;
  whatsapp_number: string;
  email: string | null;
  opening_hours_json: string;
  open_days_summary: string;
  latitude: number;
  longitude: number;
  google_maps_url: string;
  google_review_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  announcement_text: string | null;
  announcement_active: number | boolean;
}

interface ServiceRow {
  id: string;
  slug: string;
  title: string;
  short_title: string;
  category_label: string;
  seo_title: string;
  seo_description: string;
  summary: string;
  description: string;
  starting_price: string | null;
  turnaround: string | null;
  highlights_json: string;
  faq_json: string;
  hero_image_url: string | null;
  sort_order: number;
  active: number | boolean;
}

interface GalleryRow {
  id: string;
  title: string;
  vehicle_model: string;
  service_slug: string;
  spec_badge: string | null;
  caption: string | null;
  image_url: string;
  alt_text: string;
  featured: number | boolean;
  sort_order: number;
  created_at: string | Date;
}

interface ReviewRow {
  id: string;
  author_name: string;
  vehicle: string | null;
  service_tag: string | null;
  rating: number;
  comment: string;
  featured: number | boolean;
}

function mapService(row: ServiceRow): ParsedService {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortTitle: row.short_title,
    categoryLabel: row.category_label,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    summary: row.summary,
    description: row.description,
    startingPrice: row.starting_price,
    turnaround: row.turnaround,
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    faqs: safeJsonParse<ServiceFaq[]>(row.faq_json, []),
    heroImageUrl: row.hero_image_url,
    sortOrder: Number(row.sort_order),
    active: Boolean(row.active),
  };
}

export async function getBusinessSettings(): Promise<ParsedBusinessSettings> {
  const row = await dbGet<BusinessSettingsRow>(
    "SELECT * FROM business_settings WHERE id = 'default'"
  );

  if (!row) return FALLBACK_SETTINGS;

  return {
    id: row.id,
    businessName: row.business_name,
    tagline: row.tagline,
    description: row.description,
    streetAddress: row.street_address,
    city: row.city,
    region: row.region,
    postcode: row.postcode,
    country: row.country,
    fullAddress: `${row.street_address}, ${row.city} ${row.postcode}`,
    phoneDisplay: row.phone_display,
    phoneE164: row.phone_e164,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    openingHours: safeJsonParse<OpeningHourEntry[]>(
      row.opening_hours_json,
      FALLBACK_HOURS
    ),
    openDaysSummary: row.open_days_summary,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    googleMapsUrl: row.google_maps_url,
    googleReviewUrl: row.google_review_url,
    instagramUrl: row.instagram_url,
    tiktokUrl: row.tiktok_url,
    facebookUrl: row.facebook_url,
    linkedinUrl: row.linkedin_url,
    youtubeUrl: row.youtube_url,
    announcementText: row.announcement_text,
    announcementActive: Boolean(row.announcement_active),
  };
}

export async function getActiveServices(): Promise<ParsedService[]> {
  const rows = await dbAll<ServiceRow>(
    "SELECT * FROM services WHERE active = 1 ORDER BY sort_order ASC, created_at ASC"
  );
  return rows.map(mapService);
}

export async function getAllServices(): Promise<ParsedService[]> {
  const rows = await dbAll<ServiceRow>(
    "SELECT * FROM services ORDER BY sort_order ASC, created_at ASC"
  );
  return rows.map(mapService);
}

export async function getServiceBySlug(
  slug: string
): Promise<ParsedService | null> {
  const row = await dbGet<ServiceRow>(
    "SELECT * FROM services WHERE slug = ? AND active = 1",
    [slug]
  );
  return row ? mapService(row) : null;
}

export async function getGalleryItems(options?: {
  serviceSlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<GalleryItemDTO[]> {
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (options?.serviceSlug) {
    clauses.push("service_slug = ?");
    params.push(options.serviceSlug);
  }
  if (options?.featuredOnly) {
    clauses.push("featured = 1");
  }

  let sql = "SELECT * FROM gallery_items";
  if (clauses.length > 0) {
    sql += ` WHERE ${clauses.join(" AND ")}`;
  }
  sql += " ORDER BY sort_order ASC, created_at DESC";
  if (options?.limit) {
    sql += " LIMIT ?";
    params.push(options.limit);
  }

  const rows = await dbAll<GalleryRow>(sql, params);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    vehicleModel: row.vehicle_model,
    serviceSlug: row.service_slug,
    specBadge: row.spec_badge,
    caption: row.caption,
    imageUrl: row.image_url,
    altText: row.alt_text,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  }));
}

export async function getFeaturedReviews(): Promise<ReviewDTO[]> {
  const rows = await dbAll<ReviewRow>(
    "SELECT * FROM reviews WHERE featured = 1 ORDER BY created_at DESC"
  );

  return rows.map((row) => ({
    id: row.id,
    authorName: row.author_name,
    vehicle: row.vehicle,
    serviceTag: row.service_tag,
    rating: Number(row.rating),
    comment: row.comment,
    featured: Boolean(row.featured),
  }));
}

export async function getAllReviews(): Promise<ReviewDTO[]> {
  const rows = await dbAll<ReviewRow>(
    "SELECT * FROM reviews ORDER BY created_at DESC"
  );

  return rows.map((row) => ({
    id: row.id,
    authorName: row.author_name,
    vehicle: row.vehicle,
    serviceTag: row.service_tag,
    rating: Number(row.rating),
    comment: row.comment,
    featured: Boolean(row.featured),
  }));
}

export async function getDatabaseCounts() {
  const [services, gallery, reviews, admins] = await Promise.all([
    dbGet<{ count: number | string }>(
      "SELECT COUNT(*) as count FROM services WHERE active = 1"
    ),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM gallery_items"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM reviews"),
    dbGet<{ count: number | string }>("SELECT COUNT(*) as count FROM admin_users"),
  ]);

  return {
    activeServices: Number(services?.count ?? 0),
    galleryItems: Number(gallery?.count ?? 0),
    reviews: Number(reviews?.count ?? 0),
    adminUsers: Number(admins?.count ?? 0),
  };
}
