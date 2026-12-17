import { Injectable, inject } from '@angular/core';

import type { Entry } from 'contentful';

import { Observable, defer, map } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import { RequestState } from '../../shared/models/request-state.model';

import { PaginatedResult } from '../../shared/models/paginated-result.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import { Fotografia, FotografiaSkeleton } from '../models/fotografia.model';

@Injectable({
  providedIn: 'root',
})
export class FototecaService {
  private readonly contentful = inject(ContentfulService);

  private readonly defaultPageSize = 9;

  private readonly maxPageSize = 100;

  getFotografias(
    pageIndex = 0,
    pageSize = this.defaultPageSize,
  ): Observable<RequestState<PaginatedResult<Fotografia>>> {
    return defer(() => {
      this.validatePagination(pageIndex, pageSize);

      const skip = pageIndex * pageSize;

      return this.contentful
        .getEntries<FotografiaSkeleton>({
          content_type: 'fototeca',
          order: ['-sys.createdAt', 'sys.id'],
          include: 1,
          skip,
          limit: pageSize,
        })
        .pipe(
          map((response) => ({
            items: response.items.map((entry) => this.mapFotografia(entry)),
            total: response.total,
            skip: response.skip,
            limit: response.limit,
          })),
        );
    }).pipe(
      toRequestState({
        isEmpty: (result) => result.total === 0,
        errorMessage: getContentfulErrorMessage,
      }),
    );
  }

  private validatePagination(pageIndex: number, pageSize: number): void {
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 0) {
      throw new RangeError('El índice de página no es válido.');
    }

    if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > this.maxPageSize) {
      throw new RangeError('El tamaño de página no es válido.');
    }

    if (!Number.isSafeInteger(pageIndex * pageSize)) {
      throw new RangeError('El desplazamiento de página no es válido.');
    }
  }

  private mapFotografia(entry: Entry<FotografiaSkeleton, undefined>): Fotografia {
    const imagen = mapContentfulAsset(entry.fields.contenidoFototeca);

    return {
      id: entry.sys.id,

      nombreActividad: entry.fields.nombreActividad,

      imagen: imagen?.contentType.startsWith('image/') ? imagen : null,

      descripcion: entry.fields.descripcionFototeca,

      autor: entry.fields.autorFotografia?.trim() || null,
    };
  }
}
