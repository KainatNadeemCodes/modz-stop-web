import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";
import { getMediaStorage } from "@/lib/storage";

const updateSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  vehicleModel: z.string().min(1).max(120).optional(),
  serviceSlug: z.string().min(1).max(120).optional(),
  specBadge: z.string().max(80).nullable().optional(),
  caption: z.string().max(500).nullable().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await dbGet<{
    id: string;
    title: string;
    vehicle_model: string;
    service_slug: string;
    spec_badge: string | null;
    caption: string | null;
    featured: number;
    sort_order: number;
  }>("SELECT * FROM gallery_items WHERE id = ?", [id]);

  if (!existing) {
    return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const nextTitle = d.title ?? existing.title;
  const nextVehicle = d.vehicleModel ?? existing.vehicle_model;
  const nextSlug = d.serviceSlug ?? existing.service_slug;
  const nextBadge = d.specBadge !== undefined ? d.specBadge : existing.spec_badge;
  const nextCaption = d.caption !== undefined ? d.caption : existing.caption;
  const nextFeatured =
    d.featured !== undefined ? (d.featured ? 1 : 0) : Number(existing.featured);
  const nextSort = d.sortOrder ?? Number(existing.sort_order);
  const nextAlt = `${nextVehicle} ${nextTitle}${
    nextBadge ? ` (${nextBadge})` : ""
  } by MODZ STOP LTD Derby`;

  await dbRun(
    `UPDATE gallery_items
     SET title = ?, vehicle_model = ?, service_slug = ?, spec_badge = ?,
         caption = ?, alt_text = ?, featured = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`,
    [
      nextTitle,
      nextVehicle,
      nextSlug,
      nextBadge,
      nextCaption,
      nextAlt,
      nextFeatured,
      nextSort,
      new Date().toISOString(),
      id,
    ]
  );

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath(`/services/${existing.service_slug}`);
  revalidatePath(`/services/${nextSlug}`);

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await dbGet<{
    id: string;
    image_url: string;
    service_slug: string;
  }>("SELECT id, image_url, service_slug FROM gallery_items WHERE id = ?", [id]);

  if (!existing) {
    return NextResponse.json({ error: "Gallery item not found." }, { status: 404 });
  }

  await dbRun("DELETE FROM gallery_items WHERE id = ?", [id]);
  await getMediaStorage().deleteImage(existing.image_url);

  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath(`/services/${existing.service_slug}`);

  return NextResponse.json({ ok: true });
}
