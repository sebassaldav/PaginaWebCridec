export interface YoutubeVideoUrls {
  readonly videoId: string;

  readonly watchUrl: string;

  readonly embedUrl: string;

  readonly thumbnailUrl: string;
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);

const YOUTUBE_EMBED_HOSTS = new Set(['youtube-nocookie.com', 'www.youtube-nocookie.com']);

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

export function extractYoutubeVideoId(value: string | null | undefined): string | null {
  const normalizedValue = value?.trim();

  if (!normalizedValue) {
    return null;
  }

  try {
    const url = new URL(normalizedValue);

    if (url.protocol !== 'https:' || url.username || url.password || url.port) {
      return null;
    }

    const hostname = url.hostname.toLowerCase();

    const segments = url.pathname.split('/').filter(Boolean);

    let videoId: string | null = null;

    if (hostname === 'youtu.be') {
      if (segments.length !== 1) {
        return null;
      }

      videoId = segments[0];
    } else if (YOUTUBE_HOSTS.has(hostname)) {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v');
      } else if (
        segments.length === 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        videoId = segments[1];
      }
    } else if (YOUTUBE_EMBED_HOSTS.has(hostname)) {
      if (segments.length === 2 && segments[0] === 'embed') {
        videoId = segments[1];
      }
    }

    if (!videoId || !YOUTUBE_ID_PATTERN.test(videoId)) {
      return null;
    }

    return videoId;
  } catch {
    return null;
  }
}

export function getYoutubeVideoUrls(value: string | null | undefined): YoutubeVideoUrls | null {
  const videoId = extractYoutubeVideoId(value);

  if (!videoId) {
    return null;
  }

  return {
    videoId,

    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,

    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,

    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
  };
}
