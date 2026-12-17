
import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import {
  defer,
  map,
  Observable
} from 'rxjs';

import {
  ContentfulService
} from '../../core/contentful/contentful.service';

import {
  getContentfulErrorMessage
} from '../../core/contentful/contentful.errors';

import type {
  RequestState
} from '../../shared/models/request-state.model';

import type {
  PaginatedResult
} from '../../shared/models/paginated-result.model';

import {
  toRequestState
} from '../../shared/operators/request-state.operator';

import {
  mapContentfulAsset,
  mapContentfulAssets
} from '../../shared/utils/contentful-asset.mapper';

import type {
  NoticiaSkeleton,
  NoticiaResumen,
  NoticiaDetalle
} from '../models/noticia.model';

type NoticiaEntry = Entry<NoticiaSkeleton, undefined>;

@Injectable({
  providedIn: 'root'
})
export class NoticiasService {

  private readonly contentfulService =
    inject(ContentfulService);

  private readonly latestNewsLimit = 3;

  private readonly defaultPageSize = 9;

  private readonly maxPageSize = 100;

  getLatestNews(): Observable<
    RequestState<readonly NoticiaResumen[]>
  > {

    return this.getNewsCollection(
      0,
      this.latestNewsLimit
    ).pipe(

      map(result => result.items),

      toRequestState({
        isEmpty: items => items.length === 0,
        errorMessage: getContentfulErrorMessage
      })
    );
  }

  getNewsPage(
    pageIndex = 0,
    pageSize = this.defaultPageSize
  ): Observable<
    RequestState<PaginatedResult<NoticiaResumen>>
  > {

    return defer(() => {

      this.validatePagination(
        pageIndex,
        pageSize
      );

      const skip = pageIndex * pageSize;

      return this.getNewsCollection(
        skip,
        pageSize
      );

    }).pipe(

      toRequestState({
        isEmpty: result => result.total === 0,
        errorMessage: getContentfulErrorMessage
      })
    );
  }

  getNewsDetail(
    entryId: string
  ): Observable<RequestState<NoticiaDetalle>> {

    return defer(() => {

      const id = entryId.trim();

      if (!id) {
        throw new Error(
          'El identificador de la noticia es obligatorio.'
        );
      }

      return this.contentfulService
        .getEntry<NoticiaSkeleton>(id);

    }).pipe(

      map(entry => {

        if (
          entry.sys.contentType.sys.id !== 'noticias'
        ) {
          throw new Error(
            'La entrada consultada no corresponde a una noticia.'
          );
        }

        return this.mapNewsDetail(entry);
      }),

      toRequestState({
        errorMessage: getContentfulErrorMessage
      })
    );
  }

  private getNewsCollection(
    skip: number,
    limit: number
  ): Observable<PaginatedResult<NoticiaResumen>> {

    return this.contentfulService
      .getEntries<NoticiaSkeleton>({

        content_type: 'noticias',

        select: [
          'sys.id',
          'fields.titularNoticia',
          'fields.imagenPrincipal',
          'fields.categoria',
          'fields.resumen',
          'fields.fechaPublicacion'
        ],

        order: [
          '-fields.fechaPublicacion',
          'sys.id'
        ],

        include: 1,

        skip,

        limit

      }).pipe(

        map(collection => ({

          items: collection.items.map(
            entry => this.mapNewsSummary(entry)
          ),

          total: collection.total,

          skip: collection.skip,

          limit: collection.limit

        }))
      );
  }

  private mapNewsSummary(
    entry: NoticiaEntry
  ): NoticiaResumen {

    const fields = entry.fields;

    return {
      id: entry.sys.id,

      titular: fields.titularNoticia,

      imagenPrincipal: mapContentfulAsset(
        fields.imagenPrincipal
      ),

      categoria: fields.categoria,

      resumen: fields.resumen,

      fechaPublicacion: fields.fechaPublicacion
    };
  }

  private mapNewsDetail(
    entry: NoticiaEntry
  ): NoticiaDetalle {

    return {

      ...this.mapNewsSummary(entry),

      contenido: entry.fields.contenido,

      multimedia: mapContentfulAssets(
        entry.fields.multimedia
      )
    };
  }

  private validatePagination(
    pageIndex: number,
    pageSize: number
  ): void {

    if (
      !Number.isSafeInteger(pageIndex) ||
      pageIndex < 0
    ) {
      throw new Error(
        'El índice de página debe ser un entero mayor o igual a cero.'
      );
    }

    if (
      !Number.isSafeInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > this.maxPageSize
    ) {
      throw new Error(
        'El tamaño de página debe estar entre 1 y 100.'
      );
    }

    if (!Number.isSafeInteger(pageIndex * pageSize)) {
      throw new Error(
        'El desplazamiento de la página no es válido.'
      );
    }
  }
}
