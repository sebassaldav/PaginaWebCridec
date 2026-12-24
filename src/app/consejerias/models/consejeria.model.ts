import type {
  EntryFieldTypes,
  EntrySkeletonType
} from 'contentful';

import type {
  MediaAsset
} from '../../shared/models/media-asset.model';

export interface ConsejeriaSkeleton extends EntrySkeletonType {
  contentTypeId: 'consejerias';

  fields: {
    nombreConsejeria: EntryFieldTypes.Symbol;
    imagenConsejeria: EntryFieldTypes.AssetLink;
    descripcionConsejeria: EntryFieldTypes.Text;
    orden?: EntryFieldTypes.Integer;
  };
}

export interface Consejeria {
  readonly id: string;
  readonly nombre: string;
  readonly imagen: MediaAsset | null;
  readonly descripcion: string;
}