import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { dbRun } from "@/lib/db";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await dbRun("DELETE FROM reviews WHERE id = ?", [id]);

  revalidatePath("/");
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}
