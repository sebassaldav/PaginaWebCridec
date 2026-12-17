
import type {
  Asset,
  UnresolvedLink
} from 'contentful';

import type {
  MediaAsset
} from '../models/media-asset.model';

export type ContentfulAssetReference =
  | Asset<undefined>
  | UnresolvedLink<'Asset'>
  | null
  | undefined;

function normalizeAssetUrl(
  value: string | undefined
): string | null {

  if (!value?.trim()) {
    return null;
  }

  const rawUrl = value.trim();

  const normalizedUrl = rawUrl.startsWith('//')
    ? `https:${rawUrl}`
    : rawUrl;

  try {

    const url = new URL(normalizedUrl);

    if (url.protocol === 'http:') {
      url.protocol = 'https:';
    }

    if (url.protocol !== 'https:') {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    return url.href;

  } catch {
    return null;
  }
}

export function mapContentfulAsset(
  asset: ContentfulAssetReference
): MediaAsset | null {

  if (!asset || !('fields' in asset)) {
    return null;
  }

  const file = asset.fields.file;

  if (!file) {
    return null;
  }

  const url = normalizeAssetUrl(file.url);

  if (!url) {
    return null;
  }

  return {
    id: asset.sys.id,
    url,
    titulo: asset.fields.title ?? '',
    descripcion: asset.fields.description ?? '',
    contentType: file.contentType ?? '',
    ancho: file.details?.image?.width,
    alto: file.details?.image?.height
  };
}

export function mapContentfulAssets(
  assets?: readonly ContentfulAssetReference[] | null
): readonly MediaAsset[] {

  return (assets ?? [])
    .map(mapContentfulAsset)
    .filter(
      (asset): asset is MediaAsset =>
        asset !== null
    );
}
