import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { routes } from './app.routes';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

registerLocaleData(localeEsCo);
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,

      withInMemoryScrolling({
        anchorScrolling: 'enabled',

        scrollPositionRestoration: 'enabled',
      }),
    ),
    {
      provide: LOCALE_ID,
      useValue: 'es-CO',
    },
  ],
};
