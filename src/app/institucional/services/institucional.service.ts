import { inject, Injectable } from '@angular/core';

import { map, Observable } from 'rxjs';

import {
  ContentfulService,
} from '../../core/contentful/contentful.service';

import {
  getContentfulErrorMessage,
} from '../../core/contentful/contentful.errors';

import type {
  RequestState,
} from '../../shared/models/request-state.model';

import {
  toRequestState,
} from '../../shared/operators/request-state.operator';

import {
  mapContentfulAssets,
} from '../../shared/utils/contentful-asset.mapper';

import type {
  MisionVision,
  MisionVisionSkeleton,
} from '../models/mision-vision.model';

import type {
  Historia,
  HistoriaSkeleton,
} from '../models/historia.model';

@Injectable({
  providedIn: 'root',
})
export class InstitucionalService {
  private readonly contentfulService =
    inject(ContentfulService);

  getHistoria(): Observable<RequestState<Historia | null>> {
    return this.contentfulService
      .getEntries<HistoriaSkeleton>({
        content_type: 'historia',
        order: ['-sys.updatedAt', 'sys.id'],
        include: 1,
        limit: 1,
      })
      .pipe(
        map((response): Historia | null => {
          const entry = response.items[0];

          if (!entry) {
            return null;
          }

          return {
            id: entry.sys.id,

            contenido: entry.fields.contenido,

            imagenes: mapContentfulAssets(
              entry.fields.imagenes ?? [],
            ).filter((asset) =>
              asset.contentType.startsWith('image/'),
            ),
          };
        }),

        toRequestState({
          isEmpty: (historia) => historia === null,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  getMisionVision(): Observable<
    RequestState<readonly MisionVision[]>
  > {
    return this.contentfulService
      .getEntries<MisionVisionSkeleton>({
        content_type: 'misionVision',
        order: ['fields.orden', 'sys.id'],
      })
      .pipe(
        map((response): readonly MisionVision[] =>
          response.items.map((entry) => ({
            id: entry.sys.id,
            tipo: entry.fields.tipo,
            contenido: entry.fields.contenido,
            orden: entry.fields.orden,
          })),
        ),

        toRequestState({
          isEmpty: (items) => items.length === 0,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }
}