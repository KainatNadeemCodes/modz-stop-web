import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getBusinessSettings } from "@/lib/data";
import { dbRun } from "@/lib/db";

const openingHourSchema = z.object({
  day: z.string().min(2).max(20),
  open: z.string().min(3).max(10),
  close: z.string().min(3).max(10),
  closed: z.boolean(),
});

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v.startsWith("http://") || v.startsWith("https://"),
    "Must be a valid http(s) URL"
  )
  .nullable()
  .optional();

const settingsSchema = z.object({
  tagline: z.string().min(4).max(180).optional(),
  description: z.string().min(20).max(1500).optional(),
  phoneDisplay: z.string().min(6).max(30).optional(),
  phoneE164: z.string().min(6).max(20).optional(),
  whatsappNumber: z.string().min(6).max(20).optional(),
  email: z.string().email().or(z.literal("")).nullable().optional(),
  openDaysSummary: z.string().min(4).max(120).optional(),
  openingHours: z.array(openingHourSchema).length(7).optional(),
  announcementText: z.string().max(200).nullable().optional(),
  announcementActive: z.boolean().optional(),
  googleMapsUrl: optionalUrl,
  googleReviewUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  facebookUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  youtubeUrl: optionalUrl,
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getBusinessSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid business settings." },
      { status: 400 }
    );
  }

  const current = await getBusinessSettings();
  const d = parsed.data;
  const cleanOpt = (v: string | null | undefined, fallback: string | null) => {
    if (v === undefined) return fallback;
    if (v === null || v.trim() === "") return null;
    return v.trim();
  };

  await dbRun(
    `UPDATE business_settings
     SET tagline = ?, description = ?, phone_display = ?, phone_e164 = ?,
         whatsapp_number = ?, email = ?, open_days_summary = ?,
         opening_hours_json = ?, announcement_text = ?, announcement_active = ?,
         google_maps_url = ?, google_review_url = ?,
         instagram_url = ?, tiktok_url = ?, facebook_url = ?,
         linkedin_url = ?, youtube_url = ?, updated_at = ?
     WHERE id = 'default'`,
    [
      d.tagline ?? current.tagline,
      d.description ?? current.description,
      d.phoneDisplay ?? current.phoneDisplay,
      d.phoneE164 ?? current.phoneE164,
      (d.whatsappNumber ?? current.whatsappNumber).replace(/[^\d]/g, ""),
      cleanOpt(d.email, current.email),
      d.openDaysSummary ?? current.openDaysSummary,
      JSON.stringify(d.openingHours ?? current.openingHours),
      cleanOpt(d.announcementText, current.announcementText),
      d.announcementActive !== undefined
        ? d.announcementActive
          ? 1
          : 0
        : current.announcementActive
        ? 1
        : 0,
      cleanOpt(d.googleMapsUrl, current.googleMapsUrl) || current.googleMapsUrl,
      cleanOpt(d.googleReviewUrl, current.googleReviewUrl),
      cleanOpt(d.instagramUrl, current.instagramUrl),
      cleanOpt(d.tiktokUrl, current.tiktokUrl),
      cleanOpt(d.facebookUrl, current.facebookUrl),
      cleanOpt(d.linkedinUrl, current.linkedinUrl),
      cleanOpt(d.youtubeUrl, current.youtubeUrl),
      new Date().toISOString(),
    ]
  );

  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/gallery");

  const updated = await getBusinessSettings();
  return NextResponse.json({ ok: true, settings: updated });
}
