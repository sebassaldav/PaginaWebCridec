
import {
  inject,
  Injectable
} from '@angular/core';

import {
  defer,
  map,
  Observable,
  shareReplay
} from 'rxjs';

import {
  ContentfulService
} from '../../core/contentful/contentful.service';

import {
  getContentfulErrorMessage
} from '../../core/contentful/contentful.errors';

import {
  LogoInstitucionalSkeleton
} from '../models/logo-institucional.model';

import {
  MediaAsset
} from '../models/media-asset.model';

import {
  RequestState
} from '../models/request-state.model';

import {
  toRequestState
} from '../operators/request-state.operator';

import {
  mapContentfulAsset
} from '../utils/contentful-asset.mapper';

@Injectable({
  providedIn: 'root'
})
export class LogoInstitucionalService {

  private readonly contentful =
    inject(ContentfulService);

  private readonly logoState$: Observable<
    RequestState<MediaAsset | null>
  > = defer(() =>
    this.contentful.getEntries<LogoInstitucionalSkeleton>({
      content_type: 'logo',

      order: [
        '-sys.updatedAt',
        'sys.id'
      ],

      include: 1,

      limit: 1
    })
  ).pipe(

    map(response => {

      const entry = response.items[0];

      if (!entry) {
        return null;
      }

      const logo = mapContentfulAsset(
        entry.fields.logo
      );

      return logo?.contentType.startsWith('image/')
        ? logo
        : null;
    }),

    toRequestState<MediaAsset | null>({
      isEmpty: logo => logo === null,

      errorMessage: getContentfulErrorMessage
    }),

    shareReplay({
      bufferSize: 1,
      refCount: false
    })
  );

  getLogo(): Observable<
    RequestState<MediaAsset | null>
  > {

    return this.logoState$;
  }
}
