
import { InjectionToken } from '@angular/core';

import { createClient } from 'contentful';

export type ContentfulClientFactory = typeof createClient;

export const CONTENTFUL_CLIENT_FACTORY =
  new InjectionToken<ContentfulClientFactory>(
    'CONTENTFUL_CLIENT_FACTORY',
    {
      providedIn: 'root',
      factory: () => createClient
    }
  );
