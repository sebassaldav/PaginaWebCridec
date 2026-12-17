import { InjectionToken } from '@angular/core';

import {
  EmailjsConfig
} from '../../../environments/environment.model';

import {
  environment
} from '../../../environments/environment';

export const EMAILJS_CONFIG =
  new InjectionToken<EmailjsConfig>(
    'EMAILJS_CONFIG',
    {
      providedIn: 'root',
      factory: () => environment.emailjs
    }
  );