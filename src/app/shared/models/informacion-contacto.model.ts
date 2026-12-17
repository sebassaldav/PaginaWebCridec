import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

export type InformacionContactoSkeleton = EntrySkeletonType<
  {
    nombreInstitucional: EntryFieldTypes.Symbol;
    direccion: EntryFieldTypes.Symbol;
    telefono: EntryFieldTypes.Symbol;
    correosElectronicos?: EntryFieldTypes.Array<EntryFieldTypes.Symbol>;
    horarioAtencion?: EntryFieldTypes.Text;
    ubicacion?: EntryFieldTypes.Location;
    urlFacebook?: EntryFieldTypes.Symbol;
    urlInstagram?: EntryFieldTypes.Symbol;
    urlX?: EntryFieldTypes.Symbol;
    urlYoutube?: EntryFieldTypes.Symbol;
  },
  'informacionContacto'
>;

export type RedSocialTipo = 'facebook' | 'instagram' | 'x' | 'youtube';

export interface RedSocial {
  readonly tipo: RedSocialTipo;
  readonly nombre: string;
  readonly url: string;
  readonly icono: string;
}

export interface UbicacionContacto {
  readonly lat: number;
  readonly lon: number;
}

export interface InformacionContacto {
  readonly id: string;
  readonly nombreInstitucional: string;
  readonly direccion: string;
  readonly telefono: string;
  readonly telefonoEnlace: string | null;
  readonly correosElectronicos: readonly string[];
  readonly horarioAtencion: string | null;
  readonly ubicacion: UbicacionContacto | null;
  readonly redesSociales: readonly RedSocial[];
}
