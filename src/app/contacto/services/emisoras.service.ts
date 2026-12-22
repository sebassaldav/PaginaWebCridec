import { inject, Injectable } from '@angular/core';

import type { Entry } from 'contentful';

import { map, Observable } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';
import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';
import type { RequestState } from '../../shared/models/request-state.model';
import { toRequestState } from '../../shared/operators/request-state.operator';
import { mapContentfulAsset } from '../../shared/utils/contentful-asset.mapper';

import type { Emisora, EmisoraSkeleton } from '../models/emisora.model';

@Injectable({
  providedIn: 'root',
})
export class EmisorasService {
  private readonly contentfulService = inject(ContentfulService);

  getEmisoras(): Observable<RequestState<readonly Emisora[]>> {
    return this.contentfulService
      .getEntries<EmisoraSkeleton>({
        content_type: 'emisoras',

        select: [
          'sys.id',
          'fields.nombreEmisora',
          'fields.logoEmisora',
          'fields.urlEmisora',
          'fields.ubicacion',
          'fields.orden',
          'fields.activa',
        ],

        order: ['fields.orden', 'sys.id'],

        include: 1,

        limit: 100,
      })
      .pipe(
        map((response) =>
          response.items
            .filter((entry) => entry.fields.activa !== false)
            .map((entry) => this.mapEmisora(entry))
            .filter((emisora): emisora is Emisora => emisora !== null),
        ),
        toRequestState({
          isEmpty: (emisoras) => emisoras.length === 0,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  private mapEmisora(
    entry: Entry<EmisoraSkeleton, undefined>,
  ): Emisora | null {
    const fields = entry.fields;
    const url = this.normalizeExternalUrl(fields.urlEmisora);

    // No se muestra una tarjeta si su enlace no es válido.
    if (!url) {
      return null;
    }

    return {
      id: entry.sys.id,
      nombre: fields.nombreEmisora,
      logo: mapContentfulAsset(fields.logoEmisora),
      url,
      ubicacion: fields.ubicacion?.trim() || null,
    };
  }

  private normalizeExternalUrl(value: string): string | null {
    const rawUrl = value.trim();

    if (!rawUrl) {
      return null;
    }

    const withProtocol = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`;

    try {
      const url = new URL(withProtocol);

      if (!['http:', 'https:'].includes(url.protocol)) {
        return null;
      }

      if (url.username || url.password) {
        return null;
      }

      if (url.protocol === 'http:') {
        url.protocol = 'https:';
      }

      return url.href;
    } catch {
      return null;
    }
  }
}
