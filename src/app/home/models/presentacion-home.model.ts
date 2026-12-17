import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

import type { MediaAsset } from '../../shared/models/media-asset.model';

export interface PresentacionHomeSkeleton extends EntrySkeletonType {
  contentTypeId: 'presentacionHome';

  fields: {
    titulo: EntryFieldTypes.Symbol;
    contenido: EntryFieldTypes.Text;

    bannerIzquierdo?: EntryFieldTypes.AssetLink;
    bannerDerecho?: EntryFieldTypes.AssetLink;

    cantidadCabildos: EntryFieldTypes.Integer;
    cantidadMunicipios: EntryFieldTypes.Integer;
    poblacionIndigena: EntryFieldTypes.Symbol;
  };
}

export interface PresentacionHome {
  readonly id: string;

  readonly titulo: string;
  readonly contenido: string;

  readonly bannerIzquierdo: MediaAsset | null;
  readonly bannerDerecho: MediaAsset | null;

  readonly cantidadCabildos: number;
  readonly cantidadMunicipios: number;
  readonly poblacionIndigena: string;
}
