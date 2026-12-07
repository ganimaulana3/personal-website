import { cacheLife, cacheTag } from "next/cache";
import {
  DEFAULT_CREATOR_INSIGHT,
  formatCompactMetric,
  formatPercentMetric,
  type CreatorInsightData,
  type TikTokTokenResponse,
  type TikTokUserInfo,
  type TikTokVideoItem,
} from "./types";

const TIKTOK_API_BASE = "https://open.tiktokapis.com/v2";

export function getTikTokConfig() {
  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim() ?? "";
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim() ?? "";
  const redirectUri = process.env.TIKTOK_REDIRECT_URI?.trim() ?? "";
  const refreshToken = process.env.TIKTOK_REFRESH_TOKEN?.trim() ?? "";
  const handle = process.env.TIKTOK_HANDLE?.trim() || DEFAULT_CREATOR_INSIGHT.handle;

  return {
    clientKey,
    clientSecret,
    redirectUri,
    refreshToken,
    handle,
    hasOAuthConfig: Boolean(clientKey && clientSecret && redirectUri),
    hasLiveConfig: Boolean(clientKey && clientSecret && refreshToken),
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

export async function refreshTikTokAccessToken(): Promise<TikTokTokenResponse> {
  const { clientKey, clientSecret, refreshToken } = getTikTokConfig();
  if (!clientKey || !clientSecret || !refreshToken) {
    throw new Error("Missing TikTok OAuth refresh credentials");
  }

  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });

  const res = await fetch(`${TIKTOK_API_BASE}/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error_description || data.error || "Failed to refresh TikTok token");
  }

  return data as TikTokTokenResponse;
}

async function fetchTikTokUserInfo(accessToken: string): Promise<TikTokUserInfo> {
  const fields = [
    "open_id",
    "avatar_url",
    "display_name",
    "username",
    "is_verified",
    "follower_count",
    "following_count",
    "likes_count",
    "video_count",
  ].join(",");

  const res = await fetch(`${TIKTOK_API_BASE}/user/info/?fields=${fields}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  const json = await res.json();
  if (!res.ok || json.error?.code !== "ok") {
    throw new Error(json.error?.message || "Failed to fetch TikTok user info");
  }

  return (json.data?.user ?? {}) as TikTokUserInfo;
}

async function fetchTikTokVideos(
  accessToken: string,
  maxCount = 20
): Promise<TikTokVideoItem[]> {
  const fields = [
    "id",
    "view_count",
    "like_count",
    "comment_count",
    "share_count",
    "create_time",
  ].join(",");

  const res = await fetch(`${TIKTOK_API_BASE}/video/list/?fields=${fields}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ max_count: maxCount }),
    cache: "no-store",
  });

  const json = await res.json();
  if (!res.ok || json.error?.code !== "ok") {
    throw new Error(json.error?.message || "Failed to fetch TikTok video list");
  }

  return (json.data?.videos ?? []) as TikTokVideoItem[];
}

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function aggregateInsightData(
  user: TikTokUserInfo,
  videos: TikTokVideoItem[],
  fallbackHandle: string
): CreatorInsightData {
  const rawUsername = user.username?.replace(/^@/, "").trim();
  const handle = rawUsername ? `@${rawUsername}` : fallbackHandle;

  const views = videos.map((v) => v.view_count ?? 0);
  const totalViewsNum = views.reduce((sum, v) => sum + v, 0);
  const averageViewsNum = videos.length > 0 ? totalViewsNum / videos.length : 0;
  const medianViewsNum = computeMedian(views);

  const totalInteractions = videos.reduce(
    (sum, v) =>
      sum + (v.like_count ?? 0) + (v.comment_count ?? 0) + (v.share_count ?? 0),
    0
  );
  const engagementRatio =
    totalViewsNum > 0 ? totalInteractions / totalViewsNum : 0;

  return {
    handle,
    displayName: user.display_name || handle.replace(/^@/, ""),
    avatarUrl: user.avatar_url || DEFAULT_CREATOR_INSIGHT.avatarUrl,
    profileUrl: `https://www.tiktok.com/${handle}`,
    verified: Boolean(user.is_verified),
    source: "tiktok-api",
    updatedAt: new Date().toISOString(),
    metrics: {
      followers: formatCompactMetric(user.follower_count ?? 0),
      averageViews: formatCompactMetric(averageViewsNum),
      medianViews: formatCompactMetric(medianViewsNum),
      totalViews: formatCompactMetric(totalViewsNum),
      engagement: formatPercentMetric(engagementRatio),
    },
  };
}

/**
 * Server-side cached creator insights fetcher.
 * Uses TikTok Display API when TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET,
 * and TIKTOK_REFRESH_TOKEN are configured; otherwise returns fallback data.
 */
export async function getCreatorInsights(): Promise<CreatorInsightData> {
  "use cache";
  cacheLife("hours");
  cacheTag("tiktok-insights");

  const config = getTikTokConfig();
  if (!config.hasLiveConfig) {
    return DEFAULT_CREATOR_INSIGHT;
  }

  try {
    const token = await refreshTikTokAccessToken();
    const [user, videos] = await Promise.all([
      fetchTikTokUserInfo(token.access_token),
      fetchTikTokVideos(token.access_token, 20),
    ]);

    return aggregateInsightData(user, videos, config.handle);
  } catch (error) {
    console.error("[tiktok-insights] Falling back to static data:", error);
    return DEFAULT_CREATOR_INSIGHT;
  }
}
