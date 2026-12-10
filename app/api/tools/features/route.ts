import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";

// Feature gate untuk tool publik. Mode "drift" 8D audio dan pitch/tempo
// eksklusif admin — dicek via session JWT yang sudah ada.
export async function GET() {
  try {
    const user = await getCurrentUser();
    const isAdmin = user?.role === "admin";
    return NextResponse.json(
      { driftEnabled: isAdmin, pitchTempoEnabled: isAdmin },
      { headers: { "cache-control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { driftEnabled: false },
      { status: 500, headers: { "cache-control": "no-store" } }
    );
  }
}
