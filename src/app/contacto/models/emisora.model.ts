import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

/** Esquema del Content Type `emisoras` en Contentful. */
export interface EmisoraSkeleton extends EntrySkeletonType {
  contentTypeId: 'emisoras';

  fields: {
    nombreEmisora: EntryFieldTypes.Symbol;
    logoEmisora?: EntryFieldTypes.AssetLink;
    urlEmisora: EntryFieldTypes.Symbol;
    ubicacion?: EntryFieldTypes.Symbol;
    orden?: EntryFieldTypes.Integer;
    activa?: EntryFieldTypes.Boolean;
  };
}

/** Modelo de presentación utilizado por el componente de emisoras. */
export interface Emisora {
  readonly id: string;
  readonly nombre: string;
  readonly logo: MediaAsset | null;
  readonly url: string;
  readonly ubicacion: string | null;
}
