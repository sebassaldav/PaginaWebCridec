import { DOCUMENT } from '@angular/common';

import { TestBed } from '@angular/core/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  EMAILJS_CONFIG
} from '../../core/emailjs/emailjs.config';

import {
  EmailjsConfig
} from '../../../environments/environment.model';

import {
  RecaptchaApi,
  RecaptchaCallbacks,
  RecaptchaError,
  RecaptchaService
} from './recaptcha.service';

describe('RecaptchaService', () => {

  let service: RecaptchaService;

  let document: Document;

  let config: EmailjsConfig;

  let container: HTMLElement;

  let api: RecaptchaApi;

  let callbacks: RecaptchaCallbacks;

  let browserWindow: Window & {

    grecaptcha?: RecaptchaApi;

  };

  const scriptId = 'cridec-recaptcha-script';

  const readyMock = vi.fn(
    (callback: () => void) => callback()
  );

  const renderMock = vi.fn().mockReturnValue(0);

  const resetMock = vi.fn();

  const responseMock = vi.fn()
    .mockReturnValue('captcha-token-test');

  beforeEach(() => {

    vi.clearAllMocks();

    readyMock.mockImplementation(
      callback => callback()
    );

    renderMock.mockReturnValue(0);

    responseMock.mockReturnValue(
      'captcha-token-test'
    );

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

    document = TestBed.inject(DOCUMENT);

    browserWindow = document.defaultView as Window & {

      grecaptcha?: RecaptchaApi;

    };

    delete browserWindow.grecaptcha;

    document.getElementById(scriptId)?.remove();

    api = {

      ready: readyMock,

      render: renderMock,

      reset: resetMock,

      getResponse: responseMock

    };

    callbacks = {

      onSuccess: vi.fn(),

      onExpired: vi.fn(),

      onError: vi.fn()

    };

    container = document.createElement('div');

    document.body.appendChild(container);

    service = TestBed.inject(RecaptchaService);

  });

  afterEach(() => {

    container.remove();

    document.getElementById(scriptId)?.remove();

    delete browserWindow.grecaptcha;

    vi.useRealTimers();

  });

  it('should create the service', () => {

    expect(service).toBeTruthy();

  });

  it('should not load the script during construction', () => {

    expect(
      document.getElementById(scriptId)
    ).toBeNull();

  });

  it('should reuse an available reCAPTCHA API', async () => {

    browserWindow.grecaptcha = api;

    await expect(
      service.cargar()
    ).resolves.toBe(api);

    expect(readyMock).toHaveBeenCalledTimes(1);

    expect(
      document.getElementById(scriptId)
    ).toBeNull();

  });

  it('should load the Google script when requested', async () => {

    const promise = service.cargar();

    const script = document.getElementById(
      scriptId
    ) as HTMLScriptElement;

    expect(script).toBeTruthy();

    expect(script.src).toBe(
      'https://www.google.com/recaptcha/api.js?render=explicit&hl=es'
    );

    expect(script.async).toBe(true);

    expect(script.defer).toBe(true);

    browserWindow.grecaptcha = api;

    script.dispatchEvent(new Event('load'));

    await expect(promise).resolves.toBe(api);

  });

  it('should share concurrent loading requests', async () => {

    const first = service.cargar();

    const second = service.cargar();

    expect(first).toBe(second);

    expect(
      document.querySelectorAll(`#${scriptId}`).length
    ).toBe(1);

    browserWindow.grecaptcha = api;

    document.getElementById(scriptId)!
      .dispatchEvent(new Event('load'));

    await Promise.all([first, second]);

    expect(readyMock).toHaveBeenCalledTimes(1);

  });

  it('should reuse the successfully loaded API', async () => {

    browserWindow.grecaptcha = api;

    await service.cargar();

    await service.cargar();

    expect(readyMock).toHaveBeenCalledTimes(1);

  });

  it('should reject script loading errors', async () => {

    const promise = service.cargar();

    const assertion = expect(promise)
      .rejects.toBeInstanceOf(RecaptchaError);

    document.getElementById(scriptId)!
      .dispatchEvent(new Event('error'));

    await assertion;

    expect(
      document.getElementById(scriptId)
    ).toBeNull();

  });

  it('should allow loading again after an error', async () => {

    const first = service.cargar();

    const assertion = expect(first)
      .rejects.toBeInstanceOf(RecaptchaError);

    document.getElementById(scriptId)!
      .dispatchEvent(new Event('error'));

    await assertion;

    const second = service.cargar();

    expect(second).not.toBe(first);

    browserWindow.grecaptcha = api;

    document.getElementById(scriptId)!
      .dispatchEvent(new Event('load'));

    await expect(second).resolves.toBe(api);

  });

  it('should reject a loaded script without an API', async () => {

    const promise = service.cargar();

    const assertion = expect(promise)
      .rejects.toBeInstanceOf(RecaptchaError);

    document.getElementById(scriptId)!
      .dispatchEvent(new Event('load'));

    await assertion;

  });

  it('should reject when loading exceeds the timeout', async () => {

    vi.useFakeTimers();

    const promise = service.cargar();

    const assertion = expect(promise)
      .rejects.toThrow('tardó demasiado');

    await vi.advanceTimersByTimeAsync(15000);

    await assertion;

    expect(
      document.getElementById(scriptId)
    ).toBeNull();

  });

  it('should wait until the API is ready', async () => {

    let readyCallback!: () => void;

    readyMock.mockImplementation(callback => {

      readyCallback = callback;

    });

    browserWindow.grecaptcha = api;

    const promise = service.cargar();

    expect(readyCallback).toBeDefined();

    readyCallback();

    await expect(promise).resolves.toBe(api);

  });

  it('should reject errors during API initialization', async () => {

    readyMock.mockImplementation(() => {

      throw new Error('Initialization error');

    });

    browserWindow.grecaptcha = api;

    await expect(
      service.cargar()
    ).rejects.toBeInstanceOf(RecaptchaError);

  });

  it('should render the captcha with the configured site key', async () => {

    browserWindow.grecaptcha = api;

    const widgetId = await service.renderizar(
      container,
      callbacks
    );

    expect(widgetId).toBe(0);

    expect(renderMock).toHaveBeenCalledWith(

      container,

      {

        sitekey: 'site-key-test',

        theme: 'light',

        size: 'normal',

        callback: callbacks.onSuccess,

        'expired-callback': callbacks.onExpired,

        'error-callback': callbacks.onError

      }

    );

  });

  it('should support compact captcha rendering', async () => {

    browserWindow.grecaptcha = api;

    await service.renderizar(

      container,

      callbacks,

      'compact'

    );

    expect(renderMock).toHaveBeenCalledWith(

      container,

      expect.objectContaining({

        size: 'compact'

      })

    );

  });

  it('should reject missing site key configuration', async () => {

    Object.assign(config, {

      recaptchaSiteKey: '   '

    });

    await expect(

      service.renderizar(container, callbacks)

    ).rejects.toBeInstanceOf(RecaptchaError);

    expect(renderMock).not.toHaveBeenCalled();

    expect(
      document.getElementById(scriptId)
    ).toBeNull();

  });

  it('should reject disconnected containers', async () => {

    browserWindow.grecaptcha = api;

    container.remove();

    await expect(

      service.renderizar(container, callbacks)

    ).rejects.toBeInstanceOf(RecaptchaError);

    expect(renderMock).not.toHaveBeenCalled();

  });

  it('should normalize captcha rendering errors', async () => {

    browserWindow.grecaptcha = api;

    renderMock.mockImplementationOnce(() => {

      throw new Error('Google rendering error');

    });

    await expect(

      service.renderizar(container, callbacks)

    ).rejects.toBeInstanceOf(RecaptchaError);

  });

  it('should reset the requested widget', () => {

    browserWindow.grecaptcha = api;

    service.restablecer(0);

    expect(resetMock).toHaveBeenCalledWith(0);

  });

  it('should safely reset when the API is unavailable', () => {

    expect(() => {

      service.restablecer(0);

    }).not.toThrow();

  });

  it('should return the current captcha response', () => {

    browserWindow.grecaptcha = api;

    expect(
      service.obtenerRespuesta(0)
    ).toBe('captcha-token-test');

    expect(responseMock).toHaveBeenCalledWith(0);

  });

  it('should return an empty response when the API is unavailable', () => {

    expect(
      service.obtenerRespuesta(0)
    ).toBe('');

  });

});