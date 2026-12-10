import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getGalleryItems } from "@/lib/data";
import { dbRun } from "@/lib/db";
import { getMediaStorage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await getGalleryItems();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const vehicleModel = String(formData.get("vehicleModel") || "").trim();
    const serviceSlug = String(
      formData.get("serviceSlug") || "window-tinting-derby"
    ).trim();
    const specBadge = String(formData.get("specBadge") || "").trim() || null;
    const caption = String(formData.get("caption") || "").trim() || null;
    const featured = formData.get("featured") === "true" ? 1 : 0;

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file (JPG, PNG, WebP, or AVIF)." },
        { status: 400 }
      );
    }
    if (!title || !vehicleModel) {
      return NextResponse.json(
        { error: "Title and vehicle model are required." },
        { status: 400 }
      );
    }

    const storage = getMediaStorage();
    const stored = await storage.saveImage(file);

    const altText =
      String(formData.get("altText") || "").trim() ||
      `${vehicleModel} ${title}${specBadge ? ` (${specBadge})` : ""} by MODZ STOP LTD Derby`;

    const id = crypto.randomUUID();
    await dbRun(
      `INSERT INTO gallery_items (
        id, title, vehicle_model, service_slug, spec_badge, caption,
        image_url, alt_text, featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        id,
        title,
        vehicleModel,
        serviceSlug,
        specBadge,
        caption,
        stored.url,
        altText,
        featured,
      ]
    );

    revalidatePath("/");
    revalidatePath("/gallery");
    revalidatePath(`/services/${serviceSlug}`);

    const items = await getGalleryItems();
    const created = items.find((i) => i.id === id);

    return NextResponse.json({ ok: true, item: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload photo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
