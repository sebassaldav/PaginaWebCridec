import { DOCUMENT } from '@angular/common';

import {
  Injectable,
  inject
} from '@angular/core';

import {
  EMAILJS_CONFIG
} from '../../core/emailjs/emailjs.config';

export interface RecaptchaRenderOptions {

  sitekey: string;

  callback: (token: string) => void;

  'expired-callback': () => void;

  'error-callback': () => void;

  theme?: 'light' | 'dark';

  size?: 'normal' | 'compact';

}

export interface RecaptchaApi {

  ready(callback: () => void): void;

  render(
    container: HTMLElement,
    options: RecaptchaRenderOptions
  ): number;

  reset(widgetId: number): void;

  getResponse(widgetId: number): string;

}

interface RecaptchaWindow extends Window {

  grecaptcha?: RecaptchaApi;

}

export interface RecaptchaCallbacks {

  onSuccess: (token: string) => void;

  onExpired: () => void;

  onError: () => void;

}

export class RecaptchaError extends Error {

  constructor(message: string) {

    super(message);

    this.name = 'RecaptchaError';

  }

}

@Injectable({
  providedIn: 'root'
})
export class RecaptchaService {

  private readonly document = inject(DOCUMENT);

  private readonly config = inject(EMAILJS_CONFIG);

  private readonly scriptId = 'cridec-recaptcha-script';

  private readonly scriptUrl =
    'https://www.google.com/recaptcha/api.js?render=explicit&hl=es';

  private readonly loadTimeout = 15000;

  private loadingPromise?: Promise<RecaptchaApi>;

  private get browserWindow(): RecaptchaWindow | null {

    return this.document.defaultView as RecaptchaWindow | null;

  }

  cargar(): Promise<RecaptchaApi> {

    if (this.loadingPromise) {

      return this.loadingPromise;

    }

    const browserWindow = this.browserWindow;

    if (!browserWindow) {

      return Promise.reject(

        new RecaptchaError(
          'La verificación de seguridad no está disponible.'
        )

      );

    }

    this.loadingPromise = this.cargarApi(browserWindow)
      .catch(error => {

        this.loadingPromise = undefined;

        throw error;

      });

    return this.loadingPromise;

  }

  private cargarApi(
    browserWindow: RecaptchaWindow
  ): Promise<RecaptchaApi> {

    return new Promise<RecaptchaApi>((resolve, reject) => {

      let script: HTMLScriptElement | null = null;

      let settled = false;

      let timeoutId: number;

      const limpiarListeners = (): void => {

        browserWindow.clearTimeout(timeoutId);

        script?.removeEventListener('load', onLoad);

        script?.removeEventListener('error', onError);

      };

      const finalizarError = (message: string): void => {

        if (settled) {

          return;

        }

        settled = true;

        limpiarListeners();

        script?.remove();

        reject(new RecaptchaError(message));

      };

      const finalizarCarga = (): void => {

        if (settled) {

          return;

        }

        const api = browserWindow.grecaptcha;

        if (!api || typeof api.ready !== 'function') {

          finalizarError(
            'No fue posible inicializar la verificación de seguridad.'
          );

          return;

        }

        try {

          api.ready(() => {

            if (settled) {

              return;

            }

            if (typeof api.render !== 'function') {

              finalizarError(
                'La API de verificación de seguridad no está disponible.'
              );

              return;

            }

            settled = true;

            limpiarListeners();

            resolve(api);

          });

        } catch {

          finalizarError(
            'No fue posible inicializar la verificación de seguridad.'
          );

        }

      };

      const onLoad = (): void => {

        finalizarCarga();

      };

      const onError = (): void => {

        finalizarError(
          'No fue posible cargar la verificación de seguridad.'
        );

      };

      timeoutId = browserWindow.setTimeout(() => {

        finalizarError(
          'La verificación de seguridad tardó demasiado en cargar.'
        );

      }, this.loadTimeout);

      if (
        browserWindow.grecaptcha &&
        typeof browserWindow.grecaptcha.ready === 'function'
      ) {

        finalizarCarga();

        return;

      }

      script = this.document.getElementById(
        this.scriptId
      ) as HTMLScriptElement | null;

      const nuevoScript = !script;

      if (!script) {

        script = this.document.createElement('script');

        script.id = this.scriptId;

        script.src = this.scriptUrl;

        script.async = true;

        script.defer = true;

      }

      script.addEventListener('load', onLoad);

      script.addEventListener('error', onError);

      if (nuevoScript) {

        try {

          this.document.head.appendChild(script);

        } catch {

          finalizarError(
            'No fue posible cargar la verificación de seguridad.'
          );

        }

      }

    });

  }

  async renderizar(

    container: HTMLElement,

    callbacks: RecaptchaCallbacks,

    size: 'normal' | 'compact' = 'normal'

  ): Promise<number> {

    const siteKey =
      this.config.recaptchaSiteKey?.trim();

    if (!siteKey) {

      throw new RecaptchaError(
        'La configuración de reCAPTCHA está incompleta.'
      );

    }

    const api = await this.cargar();

    if (!container.isConnected) {

      throw new RecaptchaError(
        'El contenedor de reCAPTCHA ya no está disponible.'
      );

    }

    try {

      return api.render(container, {

        sitekey: siteKey,

        theme: 'light',

        size,

        callback: callbacks.onSuccess,

        'expired-callback': callbacks.onExpired,

        'error-callback': callbacks.onError

      });

    } catch {

      throw new RecaptchaError(
        'No fue posible mostrar la verificación de seguridad.'
      );

    }

  }

  restablecer(widgetId: number): void {

    this.browserWindow?.grecaptcha?.reset(widgetId);

  }

  obtenerRespuesta(widgetId: number): string {

    return this.browserWindow?.grecaptcha
      ?.getResponse(widgetId) ?? '';

  }

}