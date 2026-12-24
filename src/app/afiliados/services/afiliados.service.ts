import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { defer, map, Observable } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import type { RequestState } from '../../shared/models/request-state.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import type { AfiliadoSkeleton, AfiliadoResumen, AfiliadoDetalle } from '../models/afiliado.model';

@Injectable({
  providedIn: 'root',
})
export class AfiliadosService {
  private readonly contentfulService = inject(ContentfulService);

  getAfiliados(): Observable<RequestState<readonly AfiliadoResumen[]>> {
    return this.contentfulService
      .getEntries<AfiliadoSkeleton>({
        content_type: 'afiliados',

        select: ['sys.id', 'fields.nombreAfiliado', 'fields.logo', 'fields.orden'],

        order: ['fields.orden', 'sys.id'],

        include: 1,

        limit: 100,
      })
      .pipe(
        map((response) => response.items.map((entry) => this.mapResumen(entry))),

        toRequestState({
          isEmpty: (afiliados) => afiliados.length === 0,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  getAfiliadoDetalle(afiliadoId: string): Observable<RequestState<AfiliadoDetalle>> {
    return defer(() => {
      const id = afiliadoId.trim();

      if (!id) {
        throw new Error('El identificador del afiliado es obligatorio.');
      }

      return this.contentfulService.getEntry<AfiliadoSkeleton>(id);
    }).pipe(
      map((entry) => {
        if (entry.sys.contentType.sys.id !== 'afiliados') {
          throw new Error('La entrada no corresponde a un afiliado.');
        }

        return this.mapDetalle(entry);
      }),

      toRequestState({
        errorMessage: getContentfulErrorMessage,
      }),
    );
  }

  private mapResumen(entry: Entry<AfiliadoSkeleton, undefined>): AfiliadoResumen {
    return {
      id: entry.sys.id,

      nombre: entry.fields.nombreAfiliado,

      logo: mapContentfulAsset(entry.fields.logo),
    };
  }

  private mapDetalle(entry: Entry<AfiliadoSkeleton, undefined>): AfiliadoDetalle {
    return {
      ...this.mapResumen(entry),

      contenido: entry.fields.contenido,
    };
  }
}
