import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/dal";
import { exchangeTikTokCode } from "@/lib/tiktok/client";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const error = searchParams.get("error");
  if (error) {
    return NextResponse.json(
      {
        error,
        description: searchParams.get("error_description") ?? "OAuth canceled",
      },
      { status: 400 }
    );
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const expectedState = request.cookies.get("tiktok_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.json(
      { error: "Invalid OAuth state or missing authorization code." },
      { status: 400 }
    );
  }

  try {
    const token = await exchangeTikTokCode(code);
    revalidateTag("tiktok-insights", "max");

    const response = NextResponse.json({
      ok: true,
      message:
        "Salin refresh_token di bawah ini ke Environment Variable TIKTOK_REFRESH_TOKEN di Vercel, lalu redeploy.",
      open_id: token.open_id,
      scope: token.scope,
      refresh_token: token.refresh_token,
      refresh_expires_in: token.refresh_expires_in,
    });

    response.cookies.delete("tiktok_oauth_state");
    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to exchange TikTok code";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
