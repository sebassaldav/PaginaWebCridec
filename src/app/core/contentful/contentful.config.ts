import { InjectionToken } from '@angular/core';

import { environment } from '../../../environments/environment';
import { ContentfulConfig } from '../../../environments/environment.model';

export const CONTENTFUL_CONFIG =
  new InjectionToken<ContentfulConfig>('CONTENTFUL_CONFIG', {
    providedIn: 'root',
    factory: () => environment.contentful
  });
