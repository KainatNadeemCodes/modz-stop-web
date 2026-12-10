import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateAdmin, setAdminSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const session = await authenticateAdmin(
      parsed.data.email,
      parsed.data.password
    );
    if (!session) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const proto = req.headers.get("x-forwarded-proto");
    const isHttps = proto === "https" || req.url.startsWith("https://");
    await setAdminSessionCookie(session, isHttps);

    return NextResponse.json({ ok: true, user: session });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
