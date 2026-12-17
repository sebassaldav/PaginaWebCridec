import { InjectionToken } from '@angular/core';

import { send } from '@emailjs/browser';

export type EmailjsClient = typeof send;

export const EMAILJS_CLIENT =
  new InjectionToken<EmailjsClient>(
    'EMAILJS_CLIENT',
    {
      providedIn: 'root',
      factory: () => send
    }
  );