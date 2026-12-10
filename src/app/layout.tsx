import type { Metadata, Viewport } from "next";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { BookingProvider } from "@/components/booking/BookingModalContext";
import {
  getActiveServices,
  getBusinessSettings,
  getFeaturedReviews,
} from "@/lib/data";
import { buildLocalBusinessJsonLd, SITE_URL } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MODZ STOP LTD | Car Window Tinting, Wrapping & Styling in Derby",
    template: "%s | MODZ STOP LTD Derby",
  },
  description:
    "Based on Normanton Road, Derby DE23 6RH, MODZ STOP LTD specializes in car window tinting, full & roof wrapping, PPF, custom body kits, de-chroming, de-badging, and bespoke steering wheel stitching. Open 7 days, 9am–8pm.",
  keywords: [
    "car window tinting Derby",
    "car wrapping Derby",
    "roof wrap Derby",
    "paint protection film Derby",
    "PPF Derby",
    "de-chroming Derby",
    "chrome delete Derby",
    "custom body kits Derby",
    "steering wheel stitching Derby",
    "MODZ STOP LTD",
    "Normanton Road Derby car styling",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: "MODZ STOP LTD",
    title: "MODZ STOP LTD | Car Window Tinting, Wrapping & Styling in Derby",
    description:
      "Premier Derby automotive styling studio: window tinting, full & roof car wraps, PPF, body kits, de-chroming, de-badging & bespoke steering wheel stitching.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MODZ STOP LTD | Automotive Styling & Tinting Studio in Derby",
    description:
      "Window tinting, car wrapping, PPF, body kits, de-chroming & steering wheel stitching on Normanton Road, Derby DE23 6RH.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, services, reviews] = await Promise.all([
    getBusinessSettings(),
    getActiveServices(),
    getFeaturedReviews(),
  ]);

  const localBusinessSchema = buildLocalBusinessJsonLd(
    settings,
    services,
    reviews
  );

  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-obsidian text-slate-100 antialiased">
        <JsonLd data={localBusinessSchema} />
        <BookingProvider settings={settings} services={services}>
          {children}
        </BookingProvider>
      </body>
    </html>
  );
}
