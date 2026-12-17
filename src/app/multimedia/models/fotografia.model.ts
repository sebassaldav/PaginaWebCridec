import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export type FotografiaSkeleton = EntrySkeletonType<
  {
    nombreActividad: EntryFieldTypes.Symbol;
    contenidoFototeca: EntryFieldTypes.AssetLink;
    descripcionFototeca: EntryFieldTypes.Text;
    autorFotografia?: EntryFieldTypes.Symbol;
  },
  'fototeca'
>;

export interface Fotografia {
  readonly id: string;

  readonly nombreActividad: string;

  readonly imagen: MediaAsset | null;

  readonly descripcion: string;

  readonly autor: string | null;
}
