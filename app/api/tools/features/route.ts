import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";

// Feature gate untuk tool publik. Saat ini hanya mode "drift" 8D audio
// yang eksklusif admin — dicek via session JWT yang sudah ada.
export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json(
      { driftEnabled: user?.role === "admin" },
      { headers: { "cache-control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { driftEnabled: false },
      { status: 500, headers: { "cache-control": "no-store" } }
    );
  }
}
