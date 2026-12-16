import type { EntryFieldTypes } from 'contentful';

export type MisionVisionSkeleton = {
  contentTypeId: 'misionVision';

  fields: {
    tipo: EntryFieldTypes.Symbol;
    contenido: EntryFieldTypes.Text;
    orden: EntryFieldTypes.Integer;
  };
};

export interface MisionVision {
  readonly id: string;
  readonly tipo: string;
  readonly contenido: string;
  readonly orden: number;
}
