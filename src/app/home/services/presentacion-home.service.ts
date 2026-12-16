import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { map, Observable } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import { RequestState } from '../../shared/models/request-state.model';

import { MediaAsset } from '../../shared/models/media-asset.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import { PresentacionHome, PresentacionHomeSkeleton } from '../models/presentacion-home.model';

@Injectable({
  providedIn: 'root',
})
export class PresentacionHomeService {
  private readonly contentfulService = inject(ContentfulService);

  getPresentacion(): Observable<RequestState<PresentacionHome | null>> {
    return this.contentfulService
      .getEntries<PresentacionHomeSkeleton>({
        content_type: 'presentacionHome',

        order: ['-sys.updatedAt', 'sys.id'],

        include: 1,

        limit: 1,
      })
      .pipe(
        map((response) => {
          const entry = response.items[0];

          return entry ? this.mapPresentacion(entry) : null;
        }),

        toRequestState({
          isEmpty: (presentacion) => presentacion === null,

          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  private mapPresentacion(entry: Entry<PresentacionHomeSkeleton, undefined>): PresentacionHome {
    const fields = entry.fields;

    return {
      id: entry.sys.id,

      titulo: fields.titulo,

      contenido: fields.contenido,

      bannerIzquierdo: this.onlyImage(mapContentfulAsset(fields.bannerIzquierdo)),

      bannerDerecho: this.onlyImage(mapContentfulAsset(fields.bannerDerecho)),

      cantidadCabildos: fields.cantidadCabildos,

      cantidadMunicipios: fields.cantidadMunicipios,

      poblacionIndigena: fields.poblacionIndigena,
    };
  }

  private onlyImage(asset: MediaAsset | null): MediaAsset | null {
    return asset?.contentType.startsWith('image/') ? asset : null;
  }
}
