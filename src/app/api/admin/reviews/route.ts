import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getAllReviews } from "@/lib/data";
import { dbRun } from "@/lib/db";

const createReviewSchema = z.object({
  authorName: z.string().min(2).max(80),
  vehicle: z.string().max(80).nullable().optional(),
  serviceTag: z.string().max(100).nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().min(10).max(800),
  featured: z.boolean().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const reviews = await getAllReviews();
  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createReviewSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  await dbRun(
    `INSERT INTO reviews (id, author_name, vehicle, service_tag, rating, comment, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      d.authorName.trim(),
      d.vehicle?.trim() || null,
      d.serviceTag?.trim() || null,
      d.rating,
      d.comment.trim(),
      d.featured ? 1 : 0,
    ]
  );

  revalidatePath("/");
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
