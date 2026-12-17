import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  Recaptcha
} from './recaptcha';

import {
  RecaptchaCallbacks,
  RecaptchaService
} from '../../services/recaptcha.service';

describe('Recaptcha', () => {

  let component: Recaptcha;

  let fixture: ComponentFixture<Recaptcha>;

  let callbacks: RecaptchaCallbacks;

  const renderMock = vi.fn();

  const resetMock = vi.fn();

  const responseMock = vi.fn();

  beforeEach(async () => {

    vi.resetAllMocks();

    renderMock.mockImplementation(

      async (

        _container: HTMLElement,

        receivedCallbacks: RecaptchaCallbacks

      ) => {

        callbacks = receivedCallbacks;

        return 0;

      }

    );

    await TestBed.configureTestingModule({

      imports: [Recaptcha]

    }).compileComponents();

    TestBed.overrideProvider(

      RecaptchaService,

      {

        useValue: {

          renderizar: renderMock,

          restablecer: resetMock,

          obtenerRespuesta: responseMock

        }

      }

    );

    fixture = TestBed.createComponent(Recaptcha);

    component = fixture.componentInstance;

  });

  async function inicializar(): Promise<void> {

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();

  }

  it('should create the component', () => {

    expect(component).toBeTruthy();

  });

  it('should start in loading state', () => {

    expect(component.estado()).toBe('loading');

  });

  it('should render the captcha after view initialization', async () => {

    await inicializar();

    expect(renderMock).toHaveBeenCalledTimes(1);

    expect(component.estado()).toBe('ready');

  });

  it('should render the security verification label', async () => {

    await inicializar();

    expect(
      fixture.nativeElement.textContent
    ).toContain('Verificación de seguridad');

  });

  it('should display instructions when ready', async () => {

    await inicializar();

    expect(
      fixture.nativeElement.textContent
    ).toContain('Completa la verificación');

  });

  it('should emit a valid captcha token', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onSuccess('captcha-token-test');

    expect(component.estado()).toBe('verified');

    expect(emitSpy).toHaveBeenCalledWith(
      'captcha-token-test'
    );

  });

  it('should trim the captcha token', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onSuccess('  captcha-token-test  ');

    expect(emitSpy).toHaveBeenCalledWith(
      'captcha-token-test'
    );

  });

  it('should reject an empty captcha token', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onSuccess('   ');

    expect(component.estado()).toBe('ready');

    expect(emitSpy).toHaveBeenCalledWith(null);

  });

  it('should display the successful verification message', async () => {

    await inicializar();

    callbacks.onSuccess('captcha-token-test');

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent
    ).toContain(
      'Verificación completada correctamente'
    );

  });

  it('should invalidate an expired token', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onSuccess('captcha-token-test');

    callbacks.onExpired();

    expect(component.estado()).toBe('expired');

    expect(emitSpy).toHaveBeenLastCalledWith(null);

  });

  it('should display an expiration message', async () => {

    await inicializar();

    callbacks.onExpired();

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent
    ).toContain('La verificación ha expirado');

  });

  it('should handle captcha callback errors', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onError();

    expect(component.estado()).toBe('error');

    expect(component.mensajeError()).toBeTruthy();

    expect(emitSpy).toHaveBeenCalledWith(null);

  });

  it('should handle captcha loading failures', async () => {

    renderMock.mockRejectedValueOnce(

      new Error('Loading failure')

    );

    await inicializar();

    expect(component.estado()).toBe('error');

    expect(component.mensajeError()).toContain(
      'No fue posible cargar'
    );

  });

  it('should display a retry button after an error', async () => {

    renderMock.mockRejectedValueOnce(

      new Error('Loading failure')

    );

    await inicializar();

    const button = fixture.nativeElement.querySelector(

      '.recaptcha-retry'

    ) as HTMLButtonElement;

    expect(button).toBeTruthy();

    expect(button.type).toBe('button');

  });

  it('should retry initialization after a loading error', async () => {

    renderMock.mockRejectedValueOnce(

      new Error('Loading failure')

    );

    await inicializar();

    component.reintentar();

    await fixture.whenStable();

    fixture.detectChanges();

    expect(renderMock).toHaveBeenCalledTimes(2);

    expect(component.estado()).toBe('ready');

  });

  it('should reset the captcha and invalidate its token', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    callbacks.onSuccess('captcha-token-test');

    component.restablecer();

    expect(resetMock).toHaveBeenCalledWith(0);

    expect(component.estado()).toBe('ready');

    expect(emitSpy).toHaveBeenLastCalledWith(null);

  });

  it('should handle captcha reset failures', async () => {

    await inicializar();

    resetMock.mockImplementationOnce(() => {

      throw new Error('Reset failure');

    });

    component.restablecer();

    expect(component.estado()).toBe('error');

    expect(component.mensajeError()).toContain(
      'No fue posible restablecer'
    );

  });

  it('should reset an existing widget when retrying', async () => {

    await inicializar();

    callbacks.onError();

    component.reintentar();

    expect(resetMock).toHaveBeenCalledWith(0);

    expect(renderMock).toHaveBeenCalledTimes(1);

    expect(component.estado()).toBe('ready');

  });

  it('should not render an initialized widget twice', async () => {

    await inicializar();

    await component.inicializar();

    expect(renderMock).toHaveBeenCalledTimes(1);

  });

  it('should not initialize concurrently', async () => {

    fixture.detectChanges();

    await component.inicializar();

    await fixture.whenStable();

    expect(renderMock).toHaveBeenCalledTimes(1);

  });

  it('should not emit tokens after destruction', async () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    await inicializar();

    fixture.destroy();

    callbacks.onSuccess('late-token');

    callbacks.onExpired();

    callbacks.onError();

    expect(emitSpy).not.toHaveBeenCalled();

  });

  it('should ignore initialization results after destruction', async () => {

    let resolveRender!: (widgetId: number) => void;

    renderMock.mockImplementationOnce(() => {

      return new Promise<number>(resolve => {

        resolveRender = resolve;

      });

    });

    fixture.detectChanges();

    fixture.destroy();

    resolveRender(0);

    await Promise.resolve();

    expect(component.estado()).toBe('loading');

  });

  it('should safely reset before initialization', () => {

    const emitSpy = vi.spyOn(

      component.tokenChange,

      'emit'

    );

    component.restablecer();

    expect(resetMock).not.toHaveBeenCalled();

    expect(emitSpy).toHaveBeenCalledWith(null);

  });

});