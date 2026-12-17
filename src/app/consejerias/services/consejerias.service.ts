import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { map, Observable } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import { RequestState } from '../../shared/models/request-state.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import { Consejeria, ConsejeriaSkeleton } from '../models/consejeria.model';

@Injectable({
  providedIn: 'root',
})
export class ConsejeriasService {
  private readonly contentfulService = inject(ContentfulService);

  getConsejerias(): Observable<RequestState<readonly Consejeria[]>> {
    return this.contentfulService
      .getEntries<ConsejeriaSkeleton>({
        content_type: 'consejerias',

        order: ['fields.nombreConsejeria', 'sys.id'],

        include: 1,

        limit: 100,
      })
      .pipe(
        map((response): readonly Consejeria[] =>
          response.items.map((entry) => this.mapConsejeria(entry)),
        ),

        toRequestState({
          isEmpty: (consejerias) => consejerias.length === 0,

          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  private mapConsejeria(entry: Entry<ConsejeriaSkeleton, undefined>): Consejeria {
    const imagen = mapContentfulAsset(entry.fields.imagenConsejeria);

    return {
      id: entry.sys.id,

      nombre: entry.fields.nombreConsejeria,

      descripcion: entry.fields.descripcionConsejeria,

      imagen: imagen?.contentType.startsWith('image/') ? imagen : null,
    };
  }
}
