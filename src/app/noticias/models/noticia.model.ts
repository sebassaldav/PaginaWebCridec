
import type { EntryFieldTypes } from 'contentful';

import type {
  MediaAsset
} from '../../shared/models/media-asset.model';

export type NoticiaSkeleton = {
  contentTypeId: 'noticias';

  fields: {
    titularNoticia: EntryFieldTypes.Symbol;
    imagenPrincipal: EntryFieldTypes.AssetLink;
    contenido: EntryFieldTypes.Text;
    resumen: EntryFieldTypes.Symbol;
    fechaPublicacion: EntryFieldTypes.Date;
    multimedia?: EntryFieldTypes.Array<
      EntryFieldTypes.AssetLink
    >;
    categoria: EntryFieldTypes.Symbol;
  };
};

export interface NoticiaResumen {
  readonly id: string;
  readonly titular: string;
  readonly imagenPrincipal: MediaAsset | null;
  readonly categoria: string;
  readonly resumen: string;
  readonly fechaPublicacion: string;
}

export interface NoticiaDetalle
  extends NoticiaResumen {

  readonly contenido: string;
  readonly multimedia: readonly MediaAsset[];
}
