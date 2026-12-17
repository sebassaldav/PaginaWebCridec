import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  inject,
  output,
  signal,
  viewChild
} from '@angular/core';

import {
  RecaptchaService
} from '../../services/recaptcha.service';

export type RecaptchaStatus =

  | 'loading'

  | 'ready'

  | 'verified'

  | 'expired'

  | 'error';

@Component({

  selector: 'app-recaptcha',

  standalone: true,

  imports: [],

  templateUrl: './recaptcha.html',

  styleUrl: './recaptcha.scss',

  changeDetection: ChangeDetectionStrategy.OnPush

})
export class Recaptcha implements AfterViewInit {

  private readonly service = inject(RecaptchaService);

  private readonly zone = inject(NgZone);

  private readonly destroyRef = inject(DestroyRef);

  private readonly container =
    viewChild.required<ElementRef<HTMLDivElement>>(
      'captchaContainer'
    );

  readonly estado = signal<RecaptchaStatus>('loading');

  readonly mensajeError = signal<string | null>(null);

  readonly tokenChange = output<string | null>();

  private widgetId: number | null = null;

  private destruido = false;

  private inicializando = false;

  constructor() {

    this.destroyRef.onDestroy(() => {

      this.destruido = true;

      this.widgetId = null;

    });

  }

  ngAfterViewInit(): void {

    void this.inicializar();

  }

  async inicializar(): Promise<void> {

    if (
      this.destruido ||
      this.inicializando ||
      this.widgetId !== null
    ) {

      return;

    }

    this.inicializando = true;

    this.estado.set('loading');

    this.mensajeError.set(null);

    const element = this.container().nativeElement;

    try {

      const widgetId = await this.service.renderizar(

        element,

        {

          onSuccess: token => {

            this.zone.run(() => {

              if (this.destruido) {

                return;

              }

              const tokenNormalizado = token.trim();

              if (!tokenNormalizado) {

                this.estado.set('ready');

                this.tokenChange.emit(null);

                return;

              }

              this.estado.set('verified');

              this.mensajeError.set(null);

              this.tokenChange.emit(tokenNormalizado);

            });

          },

          onExpired: () => {

            this.zone.run(() => {

              if (this.destruido) {

                return;

              }

              this.estado.set('expired');

              this.tokenChange.emit(null);

            });

          },

          onError: () => {

            this.zone.run(() => {

              if (this.destruido) {

                return;

              }

              this.estado.set('error');

              this.mensajeError.set(
                'No fue posible completar la verificación. Inténtalo nuevamente.'
              );

              this.tokenChange.emit(null);

            });

          }

        },

        this.obtenerTamano(element)

      );

      if (this.destruido) {

        return;

      }

      this.widgetId = widgetId;

      if (this.estado() === 'loading') {

        this.estado.set('ready');

      }

    } catch {

      if (this.destruido) {

        return;

      }

      this.estado.set('error');

      this.mensajeError.set(
        'No fue posible cargar la verificación de seguridad. Comprueba tu conexión e inténtalo nuevamente.'
      );

      this.tokenChange.emit(null);

    } finally {

      this.inicializando = false;

    }

  }

  restablecer(): void {

    if (this.destruido) {

      return;

    }

    this.tokenChange.emit(null);

    if (this.widgetId === null) {

      return;

    }

    try {

      this.service.restablecer(this.widgetId);

      this.estado.set('ready');

      this.mensajeError.set(null);

    } catch {

      this.estado.set('error');

      this.mensajeError.set(
        'No fue posible restablecer la verificación. Inténtalo nuevamente.'
      );

    }

  }

  reintentar(): void {

    if (this.destruido || this.inicializando) {

      return;

    }

    if (this.widgetId !== null) {

      this.restablecer();

      return;

    }

    void this.inicializar();

  }

  private obtenerTamano(
    element: HTMLElement
  ): 'normal' | 'compact' {

    const ancho = element.clientWidth;

    return ancho > 0 && ancho < 304

      ? 'compact'

      : 'normal';

  }

}