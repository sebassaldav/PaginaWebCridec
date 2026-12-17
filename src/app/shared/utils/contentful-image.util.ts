
import type {
  MediaAsset
} from '../models/media-asset.model';

export interface ContentfulImageOptions {
  readonly width?: number;
  readonly height?: number;
  readonly quality?: number;
  readonly format?: 'webp' | 'jpg' | 'png' | 'avif';
}

const OPTIMIZABLE_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);

const CONTENTFUL_IMAGE_HOSTS = new Set([
  'images.ctfassets.net',
  'images.eu.ctfassets.net'
]);

export function getContentfulImageUrl(
  asset: MediaAsset,
  options: ContentfulImageOptions = {}
): string {

  if (!OPTIMIZABLE_IMAGE_TYPES.has(asset.contentType)) {
    return asset.url;
  }

  try {

    const url = new URL(asset.url);

    if (
      url.protocol !== 'https:' ||
      !CONTENTFUL_IMAGE_HOSTS.has(url.hostname)
    ) {
      return asset.url;
    }

    const {
      width,
      height,
      quality,
      format
    } = options;

    if (
      width !== undefined &&
      Number.isFinite(width) &&
      width > 0
    ) {
      url.searchParams.set(
        'w',
        String(Math.min(4000, Math.max(1, Math.round(width))))
      );
    }

    if (
      height !== undefined &&
      Number.isFinite(height) &&
      height > 0
    ) {
      url.searchParams.set(
        'h',
        String(Math.min(4000, Math.max(1, Math.round(height))))
      );
    }

    if (
      quality !== undefined &&
      Number.isFinite(quality)
    ) {
      url.searchParams.set(
        'q',
        String(Math.min(100, Math.max(1, Math.round(quality))))
      );
    }

    if (format) {
      url.searchParams.set('fm', format);
    }

    return url.href;

  } catch {
    return asset.url;
  }
}
