import {
  Injectable,
  inject
} from '@angular/core';

import {
  Observable,
  defer,
  map,
  catchError,
  throwError
} from 'rxjs';

import {
  EMAILJS_CONFIG
} from './emailjs.config';

import {
  EMAILJS_CLIENT
} from './emailjs-client.factory';

import {
  SolicitudContactoEnvio,
  ResultadoEnvioContacto,
  CONTACTO_LIMITES
} from '../../contacto/models/solicitud-contacto.model';

export class EmailjsConfigurationError extends Error {

  constructor(message: string) {

    super(message);

    this.name = 'EmailjsConfigurationError';

  }

}

export class EmailjsValidationError extends Error {

  constructor(message: string) {

    super(message);

    this.name = 'EmailjsValidationError';

  }

}

export class EmailjsSendError extends Error {

  constructor(
    message: string,
    public readonly status: number | null = null
  ) {

    super(message);

    this.name = 'EmailjsSendError';

  }

}

@Injectable({
  providedIn: 'root'
})
export class EmailjsService {

  private readonly config = inject(EMAILJS_CONFIG);

  private readonly client = inject(EMAILJS_CLIENT);

  enviarSolicitud(
    solicitud: SolicitudContactoEnvio
  ): Observable<ResultadoEnvioContacto> {

    return defer(() => {

      this.validarConfiguracion();

      this.validarSolicitud(solicitud);

      const parametros =
        this.crearParametros(solicitud);

      return this.client(

        this.config.serviceId.trim(),

        this.config.templateId.trim(),

        parametros,

        {
          publicKey: this.config.publicKey.trim()
        }

      );

    }).pipe(

      map(response => {

        if (
          response.status < 200 ||
          response.status >= 300
        ) {

          throw new EmailjsSendError(
            'No fue posible enviar la solicitud.',
            response.status
          );

        }

        return {

          status: response.status,

          text: response.text

        };

      }),

      catchError(error =>
        throwError(() => this.normalizarError(error))
      )

    );

  }

  private validarConfiguracion(): void {

    const camposFaltantes: string[] = [];

    if (!this.config.serviceId?.trim()) {

      camposFaltantes.push('serviceId');

    }

    if (!this.config.templateId?.trim()) {

      camposFaltantes.push('templateId');

    }

    if (!this.config.publicKey?.trim()) {

      camposFaltantes.push('publicKey');

    }

    if (!this.config.recaptchaSiteKey?.trim()) {

      camposFaltantes.push('recaptchaSiteKey');

    }

    if (camposFaltantes.length > 0) {

      throw new EmailjsConfigurationError(

        `Configuración de EmailJS incompleta: ${
          camposFaltantes.join(', ')
        }`

      );

    }

  }

  private validarSolicitud(
    solicitud: SolicitudContactoEnvio
  ): void {

    const nombre =
      solicitud.nombreCompleto.trim();

    const correo =
      solicitud.correoElectronico.trim();

    const telefono =
      solicitud.telefono.trim();

    const asunto =
      solicitud.asunto.trim();

    const mensaje =
      solicitud.mensaje.trim();

    if (

      nombre.length <
        CONTACTO_LIMITES.nombreCompleto.min ||

      nombre.length >
        CONTACTO_LIMITES.nombreCompleto.max

    ) {

      throw new EmailjsValidationError(
        'El nombre completo no es válido.'
      );

    }

    if (

      correo.length >
        CONTACTO_LIMITES.correoElectronico.max ||

      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)

    ) {

      throw new EmailjsValidationError(
        'El correo electrónico no es válido.'
      );

    }

    if (

      telefono.length >
        CONTACTO_LIMITES.telefono.max

    ) {

      throw new EmailjsValidationError(
        'El teléfono supera la longitud permitida.'
      );

    }

    if (

      asunto.length <
        CONTACTO_LIMITES.asunto.min ||

      asunto.length >
        CONTACTO_LIMITES.asunto.max ||

      /[\r\n]/.test(asunto)

    ) {

      throw new EmailjsValidationError(
        'El asunto no es válido.'
      );

    }

    if (

      mensaje.length <
        CONTACTO_LIMITES.mensaje.min ||

      mensaje.length >
        CONTACTO_LIMITES.mensaje.max

    ) {

      throw new EmailjsValidationError(
        'El mensaje no es válido.'
      );

    }

    if (solicitud.aceptaTratamientoDatos !== true) {

      throw new EmailjsValidationError(
        'Debes aceptar el tratamiento de datos personales.'
      );

    }

    if (!solicitud.captchaToken?.trim()) {

      throw new EmailjsValidationError(
        'Debes completar la verificación de seguridad.'
      );

    }

  }

  private crearParametros(
    solicitud: SolicitudContactoEnvio
  ): Record<string, string> {

    return {

      nombre:
        solicitud.nombreCompleto.trim(),

      correo_electronico:
        solicitud.correoElectronico.trim(),

      telefono:
        solicitud.telefono.trim() ||
        'No suministrado',

      asunto:
        solicitud.asunto.trim(),

      mensaje:
        solicitud.mensaje.trim(),

      fecha_envio:
        this.obtenerFechaEnvio(),

      'g-recaptcha-response':
        solicitud.captchaToken.trim()

    };

  }

  private obtenerFechaEnvio(): string {

    return new Intl.DateTimeFormat(

      'es-CO',

      {
        timeZone: 'America/Bogota',
        dateStyle: 'long',
        timeStyle: 'short'
      }

    ).format(new Date());

  }

  private normalizarError(
    error: unknown
  ): Error {

    if (
      error instanceof EmailjsConfigurationError ||
      error instanceof EmailjsValidationError ||
      error instanceof EmailjsSendError
    ) {

      return error;

    }

    const status = this.obtenerStatus(error);

    switch (status) {

      case 400:

        return new EmailjsSendError(
          'No fue posible procesar la solicitud. Verifica los datos y completa nuevamente la verificación de seguridad.',
          status
        );

      case 401:
      case 403:

        return new EmailjsSendError(
          'El servicio de contacto no está disponible temporalmente.',
          status
        );

      case 429:

        return new EmailjsSendError(
          'Se han realizado demasiadas solicitudes. Inténtalo nuevamente más tarde.',
          status
        );

      default:

        if (status !== null && status >= 500) {

          return new EmailjsSendError(
            'El servicio de correo presenta problemas temporales. Inténtalo nuevamente más tarde.',
            status
          );

        }

        return new EmailjsSendError(
          'No fue posible confirmar el envío de la solicitud. Verifica tu conexión e inténtalo nuevamente.',
          status
        );

    }

  }

  private obtenerStatus(
    error: unknown
  ): number | null {

    if (
      typeof error !== 'object' ||
      error === null
    ) {

      return null;

    }

    const status = (
      error as { status?: unknown }
    ).status;

    return typeof status === 'number' &&
      Number.isFinite(status)
        ? status
        : null;

  }

}