export interface OpeningHourEntry {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ParsedBusinessSettings {
  id: string;
  businessName: string;
  tagline: string;
  description: string;
  streetAddress: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  fullAddress: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  email: string | null;
  openingHours: OpeningHourEntry[];
  openDaysSummary: string;
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
  googleReviewUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  linkedinUrl: string | null;
  youtubeUrl: string | null;
  announcementText: string | null;
  announcementActive: boolean;
}

export interface ParsedService {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  categoryLabel: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  description: string;
  startingPrice: string | null;
  turnaround: string | null;
  highlights: string[];
  faqs: ServiceFaq[];
  heroImageUrl: string | null;
  sortOrder: number;
  active: boolean;
}

export interface GalleryItemDTO {
  id: string;
  title: string;
  vehicleModel: string;
  serviceSlug: string;
  specBadge: string | null;
  caption: string | null;
  imageUrl: string;
  altText: string;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ReviewDTO {
  id: string;
  authorName: string;
  vehicle: string | null;
  serviceTag: string | null;
  rating: number;
  comment: string;
  featured: boolean;
}

export interface WhatsAppBookingPayload {
  service?: string;
  vehicle?: string;
  tintShade?: string;
  wrapFinish?: string;
  preferredDate?: string;
  notes?: string;
}
