import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

export type VideoSkeleton = EntrySkeletonType<
  {
    tituloVideo: EntryFieldTypes.Symbol;
    urlVideo: EntryFieldTypes.Symbol;
    descripcionVideo?: EntryFieldTypes.Symbol;
  },
  'videoteca'
>;

export interface Video {
  readonly id: string;

  readonly titulo: string;

  readonly descripcion: string | null;

  readonly youtubeId: string;

  readonly urlOriginal: string;

  readonly urlReproduccion: string;

  readonly urlMiniatura: string;
}
