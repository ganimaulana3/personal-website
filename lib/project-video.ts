export type ProjectVideo =
  | { type: "youtube"; videoId: string; embedUrl: string }
  | { type: "vimeo"; videoId: string; embedUrl: string }
  | { type: "file"; src: string };

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{6,}$/;
const VIMEO_ID_PATTERN = /^\d+$/;

function cleanVideoId(value: string | null | undefined): string | null {
  const id = value?.trim();
  return id && VIDEO_ID_PATTERN.test(id) ? id : null;
}

function getYouTubeVideoId(url: URL): string | null {
  const host = url.hostname.replace(/^(www|m)\./, "");

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return cleanVideoId(id);
  }

  if (host !== "youtube.com" && host !== "youtube-nocookie.com") {
    return null;
  }

  const queryId = url.searchParams.get("v");
  if (queryId) return cleanVideoId(queryId);

  const [section, id] = url.pathname.split("/").filter(Boolean);
  if (
    (section === "shorts" ||
      section === "embed" ||
      section === "live" ||
      section === "v") &&
    id
  ) {
    return cleanVideoId(id);
  }

  return null;
}

function getVimeoVideoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;

  const segments = url.pathname.split("/").filter(Boolean);
  const numericIds = segments.filter((segment) => VIMEO_ID_PATTERN.test(segment));
  return numericIds.length > 0 ? numericIds[numericIds.length - 1] : null;
}

export function getProjectVideo(
  videoUrl: string | null | undefined
): ProjectVideo | null {
  const trimmed = videoUrl?.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) {
    return {
      type: "youtube",
      videoId: youtubeId,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}`,
    };
  }

  const vimeoId = getVimeoVideoId(url);
  if (vimeoId) {
    return {
      type: "vimeo",
      videoId: vimeoId,
      embedUrl: `https://player.vimeo.com/video/${vimeoId}`,
    };
  }

  return { type: "file", src: trimmed };
}
