export type TikTokDataSource = "tiktok-api" | "fallback";

export interface CreatorInsightMetrics {
  followers: string;
  averageViews: string;
  medianViews: string;
  totalViews: string;
  engagement: string;
}

export interface CreatorInsightData {
  handle: string;
  displayName: string;
  avatarUrl: string;
  profileUrl: string;
  verified: boolean;
  source: TikTokDataSource;
  updatedAt: string;
  metrics: CreatorInsightMetrics;
}

export interface TikTokTokenResponse {
  access_token: string;
  expires_in: number;
  open_id: string;
  refresh_expires_in: number;
  refresh_token: string;
  scope: string;
  token_type: string;
}

export interface TikTokUserInfo {
  open_id?: string;
  union_id?: string;
  avatar_url?: string;
  display_name?: string;
  username?: string;
  is_verified?: boolean;
  follower_count?: number;
  following_count?: number;
  likes_count?: number;
  video_count?: number;
}

export interface TikTokVideoItem {
  id: string;
  view_count?: number;
  like_count?: number;
  comment_count?: number;
  share_count?: number;
  create_time?: number;
}

export const DEFAULT_CREATOR_INSIGHT: CreatorInsightData = {
  handle: "@avlxedits",
  displayName: "avlxedits",
  avatarUrl: "/testing/profile.jpg",
  profileUrl: "https://www.tiktok.com/@avlxedits",
  verified: true,
  source: "fallback",
  updatedAt: "2026-12-07T00:00:00.000Z",
  metrics: {
    followers: "1.7 M",
    averageViews: "173.6 K",
    medianViews: "9.6 K",
    totalViews: "520.7 K",
    engagement: "20.41%",
  },
};

export function formatCompactMetric(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)} K`;
  return Math.round(value).toString();
}

export function formatPercentMetric(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio < 0) return "0%";
  return `${(ratio * 100).toFixed(2)}%`;
}
