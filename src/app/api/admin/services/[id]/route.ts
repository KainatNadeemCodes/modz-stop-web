import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { dbGet, dbRun } from "@/lib/db";

const updateServiceSchema = z.object({
  title: z.string().min(2).max(120).optional(),
  summary: z.string().min(10).max(500).optional(),
  description: z.string().min(20).max(2000).optional(),
  startingPrice: z.string().max(80).nullable().optional(),
  turnaround: z.string().max(80).nullable().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(99).optional(),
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
    slug: string;
    title: string;
    summary: string;
    description: string;
    starting_price: string | null;
    turnaround: string | null;
    active: number;
    sort_order: number;
  }>("SELECT * FROM services WHERE id = ?", [id]);

  if (!existing) {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  const parsed = updateServiceSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await dbRun(
    `UPDATE services
     SET title = ?, summary = ?, description = ?, starting_price = ?,
         turnaround = ?, active = ?, sort_order = ?, updated_at = ?
     WHERE id = ?`,
    [
      d.title ?? existing.title,
      d.summary ?? existing.summary,
      d.description ?? existing.description,
      d.startingPrice !== undefined ? d.startingPrice : existing.starting_price,
      d.turnaround !== undefined ? d.turnaround : existing.turnaround,
      d.active !== undefined ? (d.active ? 1 : 0) : Number(existing.active),
      d.sortOrder ?? Number(existing.sort_order),
      new Date().toISOString(),
      id,
    ]
  );

  revalidatePath("/");
  revalidatePath(`/services/${existing.slug}`);
  revalidatePath("/gallery");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true });
}
