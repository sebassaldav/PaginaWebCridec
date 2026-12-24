import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export interface AfiliadoSkeleton extends EntrySkeletonType {
  contentTypeId: 'afiliados';

  fields: {
    nombreAfiliado: EntryFieldTypes.Symbol;
    logo: EntryFieldTypes.AssetLink;
    contenido: EntryFieldTypes.Text;
    orden?: EntryFieldTypes.Integer;
  };
}

export interface AfiliadoResumen {
  readonly id: string;

  readonly nombre: string;

  readonly logo: MediaAsset | null;
}

export interface AfiliadoDetalle extends AfiliadoResumen {
  readonly contenido: string;
}
