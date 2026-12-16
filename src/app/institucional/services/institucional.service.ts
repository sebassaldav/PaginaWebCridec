
import { inject, Injectable } from '@angular/core';

import { map, Observable } from 'rxjs';

import {
  ContentfulService
} from '../../core/contentful/contentful.service';

import {
  getContentfulErrorMessage
} from '../../core/contentful/contentful.errors';

import {
  RequestState
} from '../../shared/models/request-state.model';

import {
  toRequestState
} from '../../shared/operators/request-state.operator';

import {
  MisionVision,
  MisionVisionSkeleton
} from '../models/mision-vision.model';

@Injectable({
  providedIn: 'root'
})
export class InstitucionalService {

  private readonly contentfulService =
    inject(ContentfulService);

  getMisionVision(): Observable<
    RequestState<readonly MisionVision[]>
  > {

    return this.contentfulService
      .getEntries<MisionVisionSkeleton>({
        content_type: 'misionVision',
        order: ['fields.orden', 'sys.id']
      })
      .pipe(

        map((response): readonly MisionVision[] =>
          response.items.map(entry => ({
            id: entry.sys.id,
            tipo: entry.fields.tipo,
            contenido: entry.fields.contenido,
            orden: entry.fields.orden
          }))
        ),

        toRequestState({
          isEmpty: items => items.length === 0,
          errorMessage: getContentfulErrorMessage
        })
      );
  }
}
