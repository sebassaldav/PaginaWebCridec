import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { defer, map, Observable, shareReplay } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import type { RequestState } from '../models/request-state.model';

import { toRequestState } from '../operators/request-state.operator';

import type {
  InformacionContacto,
  InformacionContactoSkeleton,
  RedSocial,
} from '../models/informacion-contacto.model';

import {
  crearRedSocial,
  normalizarCorreos,
  normalizarTelefono,
  normalizarTextoOpcional,
  normalizarUbicacion,
} from '../utils/contacto.util';

@Injectable({
  providedIn: 'root',
})
export class InformacionContactoService {
  private readonly contentful = inject(ContentfulService);

  private readonly contactoState$: Observable<RequestState<InformacionContacto | null>> = defer(
    () =>
      this.contentful.getEntries<InformacionContactoSkeleton>({
        content_type: 'informacionContacto',
        order: ['-sys.updatedAt', 'sys.id'],
        include: 0,
        limit: 1,
      }),
  ).pipe(
    map((response) => {
      const entry = response.items[0];

      return entry ? this.mapInformacionContacto(entry) : null;
    }),
    toRequestState({
      isEmpty: (contacto) => contacto === null,
      errorMessage: getContentfulErrorMessage,
    }),
    shareReplay({
      bufferSize: 1,
      refCount: false,
    }),
  );

  getInformacionContacto(): Observable<RequestState<InformacionContacto | null>> {
    return this.contactoState$;
  }

  private mapInformacionContacto(
    entry: Entry<InformacionContactoSkeleton, undefined>,
  ): InformacionContacto {
    const fields = entry.fields;

    const redesSociales = [
      crearRedSocial('facebook', fields.urlFacebook),
      crearRedSocial('instagram', fields.urlInstagram),
      crearRedSocial('x', fields.urlX),
      crearRedSocial('youtube', fields.urlYoutube),
    ].filter((red): red is RedSocial => red !== null);

    return {
      id: entry.sys.id,
      nombreInstitucional: fields.nombreInstitucional.trim(),
      direccion: fields.direccion.trim(),
      telefono: fields.telefono.trim(),
      telefonoEnlace: normalizarTelefono(fields.telefono),
      correosElectronicos: normalizarCorreos(fields.correosElectronicos),
      horarioAtencion: normalizarTextoOpcional(fields.horarioAtencion),
      ubicacion: normalizarUbicacion(fields.ubicacion),
      redesSociales,
    };
  }
}
