import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export interface PronunciamientoSkeleton extends EntrySkeletonType {
  contentTypeId: 'pronunciamientos';

  fields: {
    nombrePronunciamiento: EntryFieldTypes.Symbol;
    imagenPronunciamiento: EntryFieldTypes.AssetLink;
  };
}

export interface PronunciamientoResumen {
  readonly id: string;
  readonly nombre: string;
}

export interface PronunciamientoDetalle extends PronunciamientoResumen {
  readonly imagen: MediaAsset | null;
}
