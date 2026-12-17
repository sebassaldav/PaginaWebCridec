import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { firstValueFrom } from 'rxjs';

import {
  EmailjsConfig
} from '../../../environments/environment.model';

import {
  EMAILJS_CONFIG
} from './emailjs.config';

import {
  EMAILJS_CLIENT
} from './emailjs-client.factory';

import {
  EmailjsService,
  EmailjsConfigurationError,
  EmailjsValidationError,
  EmailjsSendError
} from './emailjs.service';

import {
  SolicitudContactoEnvio
} from '../../contacto/models/solicitud-contacto.model';

describe('EmailjsService', () => {

  let service: EmailjsService;

  let config: EmailjsConfig;

  const sendMock = vi.fn();

  const solicitud: SolicitudContactoEnvio = {

    nombreCompleto: 'Juan Pérez',

    correoElectronico: 'juan@example.com',

    telefono: '3127227662',

    asunto: 'Solicitud de información',

    mensaje: 'Quisiera conocer más información institucional.',

    aceptaTratamientoDatos: true,

    captchaToken: 'captcha-token-test'

  };

  beforeEach(() => {

    sendMock.mockReset();

    sendMock.mockResolvedValue({

      status: 200,

      text: 'OK'

    });

    config = {

      serviceId: 'service_test',

      templateId: 'template_test',

      publicKey: 'public-key-test',

      recaptchaSiteKey: 'site-key-test'

    };

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(
      EMAILJS_CONFIG,
      {
        useValue: config
      }
    );

    TestBed.overrideProvider(
      EMAILJS_CLIENT,
      {
        useValue: sendMock
      }
    );

    service = TestBed.inject(EmailjsService);

  });

  it('should create the service', () => {

    expect(service).toBeTruthy();

  });

  it('should not send an email before subscription', () => {

    service.enviarSolicitud(solicitud);

    expect(sendMock).not.toHaveBeenCalled();

  });

  it('should send a valid contact request', async () => {

    const result = await firstValueFrom(
      service.enviarSolicitud(solicitud)
    );

    expect(result).toEqual({

      status: 200,

      text: 'OK'

    });

    expect(sendMock).toHaveBeenCalledTimes(1);

  });

  it('should use the configured service and template', async () => {

    await firstValueFrom(
      service.enviarSolicitud(solicitud)
    );

    expect(sendMock).toHaveBeenCalledWith(

      config.serviceId,

      config.templateId,

      expect.any(Object),

      {
        publicKey: config.publicKey
      }

    );

  });

  it('should map the EmailJS template parameters', async () => {

    await firstValueFrom(
      service.enviarSolicitud(solicitud)
    );

    const parametros = sendMock.mock.calls[0][2];

    expect(parametros).toEqual({

      nombre: solicitud.nombreCompleto,

      correo_electronico: solicitud.correoElectronico,

      telefono: solicitud.telefono,

      asunto: solicitud.asunto,

      mensaje: solicitud.mensaje,

      fecha_envio: expect.any(String),

      'g-recaptcha-response': solicitud.captchaToken

    });

  });

  it('should trim request fields', async () => {

    await firstValueFrom(

      service.enviarSolicitud({

        ...solicitud,

        nombreCompleto: '  Juan Pérez  ',

        correoElectronico: '  juan@example.com  ',

        telefono: '  3127227662  ',

        asunto: '  Solicitud de información  ',

        mensaje: '  Mensaje de prueba válido.  ',

        captchaToken: '  captcha-token-test  '

      })

    );

    expect(
      sendMock.mock.calls[0][2]
    ).toMatchObject({

      nombre: 'Juan Pérez',

      correo_electronico: 'juan@example.com',

      telefono: '3127227662',

      asunto: 'Solicitud de información',

      mensaje: 'Mensaje de prueba válido.',

      'g-recaptcha-response': 'captcha-token-test'

    });

  });

  it('should support an optional phone number', async () => {

    await firstValueFrom(

      service.enviarSolicitud({

        ...solicitud,

        telefono: '   '

      })

    );

    expect(
      sendMock.mock.calls[0][2].telefono
    ).toBe('No suministrado');

  });

  it('should preserve message line breaks', async () => {

    const mensaje =
      'Primera línea.\nSegunda línea.';

    await firstValueFrom(

      service.enviarSolicitud({

        ...solicitud,

        mensaje

      })

    );

    expect(
      sendMock.mock.calls[0][2].mensaje
    ).toBe(mensaje);

  });

  it('should generate the date using Colombian time', async () => {

    vi.useFakeTimers();

    try {

      const fecha = new Date(
        '2026-12-18T02:00:00.000Z'
      );

      vi.setSystemTime(fecha);

      await firstValueFrom(
        service.enviarSolicitud(solicitud)
      );

      const expected = new Intl.DateTimeFormat(

        'es-CO',

        {

          timeZone: 'America/Bogota',

          dateStyle: 'long',

          timeStyle: 'short'

        }

      ).format(fecha);

      expect(
        sendMock.mock.calls[0][2].fecha_envio
      ).toBe(expected);

    } finally {

      vi.useRealTimers();

    }

  });

  it('should not include a dynamic recipient', async () => {

    await firstValueFrom(
      service.enviarSolicitud(solicitud)
    );

    const parametros = sendMock.mock.calls[0][2];

    expect(parametros).not.toHaveProperty('to_email');

    expect(parametros).not.toHaveProperty('recipient');

  });

  // ========================================
  // CONFIGURACIÓN
  // ========================================

  it.each([

    'serviceId',

    'templateId',

    'publicKey',

    'recaptchaSiteKey'

  ] as const)(

    'should reject missing configuration: %s',

    async campo => {

      Object.assign(config, {

        [campo]: '   '

      });

      await expect(

        firstValueFrom(
          service.enviarSolicitud(solicitud)
        )

      ).rejects.toBeInstanceOf(
        EmailjsConfigurationError
      );

      expect(sendMock).not.toHaveBeenCalled();

    }

  );

  // ========================================
  // VALIDACIÓN
  // ========================================

  const solicitudesInvalidas: Array<
    [string, Partial<SolicitudContactoEnvio>]
  > = [

    [
      'empty name',
      { nombreCompleto: '   ' }
    ],

    [
      'short name',
      { nombreCompleto: 'AB' }
    ],

    [
      'long name',
      { nombreCompleto: 'A'.repeat(121) }
    ],

    [
      'invalid email',
      { correoElectronico: 'invalid-email' }
    ],

    [
      'empty email',
      { correoElectronico: '' }
    ],

    [
      'long email',
      {
        correoElectronico:
          `${'a'.repeat(250)}@example.com`
      }
    ],

    [
      'long phone',
      { telefono: '1'.repeat(31) }
    ],

    [
      'short subject',
      { asunto: 'Hola' }
    ],

    [
      'long subject',
      { asunto: 'A'.repeat(151) }
    ],

    [
      'subject containing line breaks',
      { asunto: 'Asunto válido\nOtra línea' }
    ],

    [
      'short message',
      { mensaje: 'Hola' }
    ],

    [
      'long message',
      { mensaje: 'A'.repeat(3001) }
    ],

    [
      'missing consent',
      { aceptaTratamientoDatos: false }
    ],

    [
      'missing captcha',
      { captchaToken: '' }
    ],

    [
      'blank captcha',
      { captchaToken: '   ' }
    ]

  ];

  it.each(solicitudesInvalidas)(

    'should reject %s',

    async (_description, overrides) => {

      await expect(

        firstValueFrom(

          service.enviarSolicitud({

            ...solicitud,

            ...overrides

          })

        )

      ).rejects.toBeInstanceOf(
        EmailjsValidationError
      );

      expect(sendMock).not.toHaveBeenCalled();

    }

  );

  // ========================================
  // MANEJO DE ERRORES
  // ========================================

  it.each([

    [400, 'No fue posible procesar'],

    [401, 'no está disponible'],

    [403, 'no está disponible'],

    [429, 'demasiadas solicitudes'],

    [500, 'problemas temporales'],

    [503, 'problemas temporales'],

    [418, 'No fue posible confirmar']

  ])(

    'should normalize HTTP error %s',

    async (status, message) => {

      sendMock.mockRejectedValue({

        status,

        text: 'Internal provider error'

      });

      await expect(

        firstValueFrom(
          service.enviarSolicitud(solicitud)
        )

      ).rejects.toMatchObject({

        name: 'EmailjsSendError',

        status,

        message: expect.stringContaining(message)

      });

    }

  );

  it('should normalize unknown errors', async () => {

    sendMock.mockRejectedValue(
      new Error('Network failure')
    );

    await expect(

      firstValueFrom(
        service.enviarSolicitud(solicitud)
      )

    ).rejects.toMatchObject({

      name: 'EmailjsSendError',

      status: null

    });

  });

  it('should handle synchronous client errors', async () => {

    sendMock.mockImplementation(() => {

      throw new Error('Unexpected error');

    });

    await expect(

      firstValueFrom(
        service.enviarSolicitud(solicitud)
      )

    ).rejects.toBeInstanceOf(
      EmailjsSendError
    );

  });

  it('should reject unsuccessful resolved responses', async () => {

    sendMock.mockResolvedValue({

      status: 400,

      text: 'Bad request'

    });

    await expect(

      firstValueFrom(
        service.enviarSolicitud(solicitud)
      )

    ).rejects.toMatchObject({

      name: 'EmailjsSendError',

      status: 400

    });

  });

  it('should not expose internal provider error messages', async () => {

    sendMock.mockRejectedValue({

      status: 500,

      text: 'Sensitive internal provider information'

    });

    await expect(

      firstValueFrom(
        service.enviarSolicitud(solicitud)
      )

    ).rejects.toMatchObject({

      message: expect.not.stringContaining(
        'Sensitive internal provider information'
      )

    });

  });

  it('should not retry failed requests automatically', async () => {

    sendMock.mockRejectedValue({

      status: 503,

      text: 'Unavailable'

    });

    await expect(

      firstValueFrom(
        service.enviarSolicitud(solicitud)
      )

    ).rejects.toBeInstanceOf(
      EmailjsSendError
    );

    expect(sendMock).toHaveBeenCalledTimes(1);

  });

});