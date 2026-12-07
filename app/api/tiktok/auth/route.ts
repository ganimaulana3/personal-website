import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { buildTikTokAuthUrl } from "@/lib/tiktok/client";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = randomBytes(16).toString("hex");
  const authUrl = buildTikTokAuthUrl(state);

  if (!authUrl) {
    return NextResponse.json(
      {
        error:
          "TikTok OAuth belum dikonfigurasi. Pastikan TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, dan TIKTOK_REDIRECT_URI sudah diisi di environment variables.",
      },
      { status: 500 }
    );
  }

  const response = NextResponse.redirect(authUrl);
  response.cookies.set("tiktok_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
    path: "/",
  });

  return response;
}
