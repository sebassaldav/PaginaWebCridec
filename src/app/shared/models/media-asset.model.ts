export interface MediaAsset {
  readonly id: string;
  readonly url: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly contentType: string;
  readonly ancho?: number;
  readonly alto?: number;
}
