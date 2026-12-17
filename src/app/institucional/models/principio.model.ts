import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export interface PrincipioSkeleton extends EntrySkeletonType {
  contentTypeId: 'principios';

  fields: {
    nombrePrincipio: EntryFieldTypes.Symbol;
    contenidoPrincipio: EntryFieldTypes.Text;
    orden: EntryFieldTypes.Integer;
    imagenPrincipio: EntryFieldTypes.AssetLink;
  };
}

export interface Principio {
  readonly id: string;
  readonly nombre: string;
  readonly contenido: string;
  readonly orden: number;
  readonly imagen: MediaAsset | null;
}
