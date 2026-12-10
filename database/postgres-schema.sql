-- Production PostgreSQL (Neon / Supabase) schema matching local SQLite tables
CREATE TABLE IF NOT EXISTS business_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  business_name TEXT NOT NULL DEFAULT 'MODZ STOP LTD',
  tagline TEXT NOT NULL DEFAULT 'Precision Vehicle Transformations in Derby',
  description TEXT NOT NULL,
  street_address TEXT NOT NULL DEFAULT 'Normanton Road',
  city TEXT NOT NULL DEFAULT 'Derby',
  region TEXT NOT NULL DEFAULT 'Derbyshire',
  postcode TEXT NOT NULL DEFAULT 'DE23 6RH',
  country TEXT NOT NULL DEFAULT 'GB',
  phone_display TEXT NOT NULL DEFAULT '07784 513997',
  phone_e164 TEXT NOT NULL DEFAULT '+447784513997',
  whatsapp_number TEXT NOT NULL DEFAULT '447784513997',
  email TEXT,
  opening_hours_json JSONB NOT NULL,
  open_days_summary TEXT NOT NULL DEFAULT 'Open 7 Days · 9:00 AM – 8:00 PM',
  latitude DOUBLE PRECISION NOT NULL DEFAULT 52.9102,
  longitude DOUBLE PRECISION NOT NULL DEFAULT -1.4836,
  google_maps_url TEXT NOT NULL,
  google_review_url TEXT,
  instagram_url TEXT,
  tiktok_url TEXT,
  facebook_url TEXT,
  linkedin_url TEXT,
  youtube_url TEXT,
  announcement_text TEXT,
  announcement_active BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  category_label TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  starting_price TEXT,
  turnaround TEXT,
  highlights_json JSONB NOT NULL,
  faq_json JSONB NOT NULL,
  hero_image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  service_slug TEXT NOT NULL,
  spec_badge TEXT,
  caption TEXT,
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_service_slug ON gallery_items(service_slug);
CREATE INDEX IF NOT EXISTS idx_gallery_featured ON gallery_items(featured);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  author_name TEXT NOT NULL,
  vehicle TEXT,
  service_tag TEXT,
  rating INTEGER NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'OWNER',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
