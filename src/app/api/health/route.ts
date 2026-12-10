import { NextResponse } from "next/server";
import { getBusinessSettings, getDatabaseCounts } from "@/lib/data";
import { getDbDriverLabel } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, counts] = await Promise.all([
      getBusinessSettings(),
      getDatabaseCounts(),
    ]);

    return NextResponse.json({
      status: "ok",
      database: getDbDriverLabel(),
      storage: process.env.BLOB_READ_WRITE_TOKEN ? "vercel-blob" : "local",
      business: {
        businessName: settings.businessName,
        address: settings.fullAddress,
        phoneDisplay: settings.phoneDisplay,
        openDaysSummary: settings.openDaysSummary,
      },
      counts,
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}
