import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export interface HistoriaSkeleton extends EntrySkeletonType {
  contentTypeId: 'historia';

  fields: {
    contenido: EntryFieldTypes.Text;
    imagenes?: EntryFieldTypes.Array<EntryFieldTypes.AssetLink>;
  };
}

export interface Historia {
  readonly id: string;
  readonly contenido: string;
  readonly imagenes: readonly MediaAsset[];
}
