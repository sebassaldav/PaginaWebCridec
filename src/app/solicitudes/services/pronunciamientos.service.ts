import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { defer, map, Observable } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import type { RequestState } from '../../shared/models/request-state.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import type {
  PronunciamientoSkeleton,
  PronunciamientoResumen,
  PronunciamientoDetalle,
} from '../models/pronunciamiento.model';

@Injectable({
  providedIn: 'root',
})
export class PronunciamientosService {
  private readonly contentfulService = inject(ContentfulService);

  private readonly listLimit = 100;

  getPronunciamientos(): Observable<
    RequestState<readonly PronunciamientoResumen[]>
  > {
    return this.contentfulService
      .getEntries<PronunciamientoSkeleton>({
        content_type: 'pronunciamientos',

        select: ['sys.id', 'fields.nombrePronunciamiento'],

        order: ['-sys.createdAt', 'sys.id'],

        include: 0,

        limit: this.listLimit,
      })
      .pipe(
        map((response) =>
          response.items.map((entry) => this.mapResumen(entry)),
        ),

        toRequestState({
          isEmpty: (items) => items.length === 0,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  getPronunciamientoDetalle(
    entryId: string,
  ): Observable<RequestState<PronunciamientoDetalle>> {
    return defer(() => {
      const id = entryId.trim();

      if (!id) {
        throw new Error(
          'El identificador del pronunciamiento es obligatorio.',
        );
      }

      return this.contentfulService
        .getEntry<PronunciamientoSkeleton>(id);
    }).pipe(
      map((entry) => {
        if (entry.sys.contentType.sys.id !== 'pronunciamientos') {
          throw new Error(
            'La entrada no corresponde a un pronunciamiento.',
          );
        }

        return this.mapDetalle(entry);
      }),

      toRequestState({
        errorMessage: getContentfulErrorMessage,
      }),
    );
  }

  private mapResumen(
    entry: Entry<PronunciamientoSkeleton, undefined>,
  ): PronunciamientoResumen {
    return {
      id: entry.sys.id,
      nombre: entry.fields.nombrePronunciamiento,
    };
  }

  private mapDetalle(
    entry: Entry<PronunciamientoSkeleton, undefined>,
  ): PronunciamientoDetalle {
    return {
      ...this.mapResumen(entry),

      imagen: mapContentfulAsset(
        entry.fields.imagenPronunciamiento,
      ),
    };
  }
}