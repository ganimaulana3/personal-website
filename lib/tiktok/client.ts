import type { TikTokTokenResponse } from "./types";

const TIKTOK_API_BASE = "https://open.tiktokapis.com/v2";

export function getTikTokConfig() {
  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim() ?? "";
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim() ?? "";
  const redirectUri = process.env.TIKTOK_REDIRECT_URI?.trim() ?? "";

  return {
    clientKey,
    clientSecret,
    redirectUri,
    hasOAuthConfig: Boolean(clientKey && clientSecret && redirectUri),
  };
}

export function buildTikTokAuthUrl(state: string): string | null {
  const { clientKey, redirectUri } = getTikTokConfig();
  if (!clientKey || !redirectUri) return null;

  const params = new URLSearchParams({
    client_key: clientKey,
    scope: "user.info.basic,user.info.stats,video.list",
    response_type: "code",
    redirect_uri: redirectUri,
    state,
  });

  return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
}

export async function exchangeTikTokCode(
  code: string
): Promise<TikTokTokenResponse> {
  const { clientKey, clientSecret, redirectUri } = getTikTokConfig();
  if (!clientKey || !clientSecret || !redirectUri) {
    throw new Error("Missing TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, or TIKTOK_REDIRECT_URI");
  }

  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });

  const res = await fetch(`${TIKTOK_API_BASE}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error_description || data.error || "Failed to exchange TikTok code");
  }

  return data as TikTokTokenResponse;
}
