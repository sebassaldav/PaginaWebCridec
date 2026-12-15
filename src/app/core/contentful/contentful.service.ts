
import { inject, Injectable } from '@angular/core';

import {
  ContentfulClientApi,
  createClient,
  EntriesQueries,
  Entry,
  EntryCollection,
  EntrySkeletonType
} from 'contentful';

import { defer, Observable } from 'rxjs';

import { CONTENTFUL_CONFIG } from './contentful.config';
import { ContentfulConfigurationError } from './contentful.errors';

@Injectable({
  providedIn: 'root'
})
export class ContentfulService {

  private readonly config = inject(CONTENTFUL_CONFIG);

  private client?: ContentfulClientApi<undefined>;

  getEntries<T extends EntrySkeletonType>(
    query: EntriesQueries<T, undefined>
  ): Observable<EntryCollection<T, undefined>> {
    return defer(() =>
      this.getClient().getEntries<T>(query)
    );
  }

  getEntry<T extends EntrySkeletonType>(
    entryId: string
  ): Observable<Entry<T, undefined>> {
    return defer(() =>
      this.getClient().getEntry<T>(entryId)
    );
  }

  private getClient(): ContentfulClientApi<undefined> {
    if (this.client) {
      return this.client;
    }

    this.validateConfiguration();

    this.client = createClient({
      space: this.config.spaceId,
      accessToken: this.config.accessToken,
      environment: this.config.environmentId
    });

    return this.client;
  }

  private validateConfiguration(): void {
    const missingFields: string[] = [];

    if (!this.config.spaceId.trim()) {
      missingFields.push('spaceId');
    }

    if (!this.config.accessToken.trim()) {
      missingFields.push('accessToken');
    }

    if (!this.config.environmentId.trim()) {
      missingFields.push('environmentId');
    }

    if (missingFields.length > 0) {
      throw new ContentfulConfigurationError(
        `Configuración de Contentful incompleta: ${missingFields.join(', ')}`
      );
    }
  }
}