import { ComponentFixture, TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { of, Subject, throwError } from 'rxjs';

import { FormularioContacto } from './formulario-contacto';

import {
  EmailjsService,
  EmailjsSendError,
  EmailjsConfigurationError,
} from '../../../core/emailjs/emailjs.service';

import { RecaptchaService } from '../../services/recaptcha.service';

import { ResultadoEnvioContacto } from '../../models/solicitud-contacto.model';

import { By } from '@angular/platform-browser';

import { FormGroupDirective } from '@angular/forms';

describe('FormularioContacto', () => {
  let fixture: ComponentFixture<FormularioContacto>;

  let component: FormularioContacto;

  const enviarMock = vi.fn();

  const renderMock = vi.fn();

  const resetMock = vi.fn();

  const datosValidos = {
    nombreCompleto: 'Juan Pérez',

    correoElectronico: 'juan@example.com',

    telefono: '3127227662',

    asunto: 'Solicitud de información',

    mensaje: 'Quisiera conocer más información institucional.',

    aceptaTratamientoDatos: true,

    sitioWeb: '',
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    enviarMock.mockReturnValue(
      of({
        status: 200,
        text: 'OK',
      }),
    );

    renderMock.mockResolvedValue(0);

    await TestBed.configureTestingModule({
      imports: [FormularioContacto],
    }).compileComponents();

    TestBed.overrideProvider(EmailjsService, {
      useValue: {
        enviarSolicitud: enviarMock,
      },
    });

    TestBed.overrideProvider(RecaptchaService, {
      useValue: {
        renderizar: renderMock,
        restablecer: resetMock,
        obtenerRespuesta: vi.fn(),
      },
    });

    fixture = TestBed.createComponent(FormularioContacto);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  function completarFormulario(): void {
    component.formulario.setValue(datosValidos);

    component.actualizarCaptcha('captcha-token-test');
  }

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should start in idle state', () => {
    expect(component.estado()).toBe('idle');
  });

  it('should initialize an invalid empty form', () => {
    expect(component.formulario.invalid).toBe(true);
  });

  it('should initialize without a captcha token', () => {
    expect(component.captchaToken()).toBeNull();
  });

  it('should render the form title', () => {
    expect(fixture.nativeElement.textContent).toContain('Envíanos tu solicitud');
  });

  it('should render the captcha component', () => {
    expect(fixture.nativeElement.querySelector('app-recaptcha')).toBeTruthy();
  });

  it('should render the submit button', () => {
    expect(fixture.nativeElement.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should accept valid form values', () => {
    completarFormulario();

    expect(component.formulario.valid).toBe(true);
  });

  it('should allow an optional phone number', () => {
    completarFormulario();

    component.formulario.controls.telefono.setValue('');

    expect(component.formulario.valid).toBe(true);
  });

  it('should accept international phone numbers', () => {
    completarFormulario();

    component.formulario.controls.telefono.setValue('+57 (312) 722-7662');

    expect(component.formulario.valid).toBe(true);
  });

  it('should accept Unicode names', () => {
    completarFormulario();

    component.formulario.controls.nombreCompleto.setValue('María Ñañez');

    expect(component.formulario.valid).toBe(true);
  });

  it('should accept message punctuation and line breaks', () => {
    completarFormulario();

    component.formulario.controls.mensaje.setValue('Buenos días.\n¿Podrían enviarme información?');

    expect(component.formulario.valid).toBe(true);
  });

  const invalidFields: Array<[keyof typeof datosValidos, string | boolean]> = [
    ['nombreCompleto', ''],

    ['nombreCompleto', '   '],

    ['nombreCompleto', 'AB'],

    ['nombreCompleto', 'A'.repeat(121)],

    ['correoElectronico', ''],

    ['correoElectronico', 'invalid-email'],

    ['correoElectronico', 'a'.repeat(255)],

    ['telefono', 'invalid-phone'],

    ['telefono', '1'.repeat(31)],

    ['asunto', ''],

    ['asunto', 'Hola'],

    ['asunto', 'A'.repeat(151)],

    ['asunto', 'Asunto\nInválido'],

    ['mensaje', ''],

    ['mensaje', '   '],

    ['mensaje', 'Hola'],

    ['mensaje', 'A'.repeat(3001)],

    ['aceptaTratamientoDatos', false],
  ];

  it.each(invalidFields)('should reject invalid field %s', (campo, valor) => {
    completarFormulario();

    component.formulario.patchValue({
      [campo]: valor,
    });

    expect(component.formulario.invalid).toBe(true);

    component.enviar();

    expect(enviarMock).not.toHaveBeenCalled();
  });

  it('should not submit an empty form', () => {
    component.enviar();

    expect(enviarMock).not.toHaveBeenCalled();

    expect(component.intentoEnvio()).toBe(true);
  });

  it('should mark invalid controls as touched', () => {
    component.enviar();

    expect(component.formulario.controls.nombreCompleto.touched).toBe(true);
  });

  it('should reject a missing captcha token', () => {
    completarFormulario();

    component.actualizarCaptcha(null);

    component.enviar();

    expect(enviarMock).not.toHaveBeenCalled();
  });

  it('should normalize captcha tokens', () => {
    component.actualizarCaptcha('  captcha-test  ');

    expect(component.captchaToken()).toBe('captcha-test');
  });

  it('should reject blank captcha tokens', () => {
    component.actualizarCaptcha('   ');

    expect(component.captchaToken()).toBeNull();
  });

  it('should invalidate an expired captcha token', () => {
    component.actualizarCaptcha('captcha-test');

    component.actualizarCaptcha(null);

    expect(component.captchaToken()).toBeNull();
  });

  it('should reject a completed honeypot', () => {
    completarFormulario();

    component.formulario.controls.sitioWeb.setValue('https://spam.example.com');

    component.enviar();

    expect(enviarMock).not.toHaveBeenCalled();

    expect(component.estado()).toBe('error');
  });

  it('should send a valid request', () => {
    completarFormulario();

    component.enviar();

    expect(enviarMock).toHaveBeenCalledTimes(1);
  });

  it('should map the contact request correctly', () => {
    completarFormulario();

    component.enviar();

    expect(enviarMock).toHaveBeenCalledWith({
      nombreCompleto: datosValidos.nombreCompleto,

      correoElectronico: datosValidos.correoElectronico,

      telefono: datosValidos.telefono,

      asunto: datosValidos.asunto,

      mensaje: datosValidos.mensaje,

      aceptaTratamientoDatos: true,

      captchaToken: 'captcha-token-test',
    });
  });

  it('should normalize form values before sending', () => {
    completarFormulario();

    component.formulario.patchValue({
      nombreCompleto: '  Juan Pérez  ',

      correoElectronico: '  juan@example.com  ',

      asunto: '  Solicitud de información  ',
    });

    component.enviar();

    expect(enviarMock).toHaveBeenCalledWith(
      expect.objectContaining({
        nombreCompleto: 'Juan Pérez',

        correoElectronico: 'juan@example.com',

        asunto: 'Solicitud de información',
      }),
    );
  });

  it('should not include the honeypot in the request', () => {
    completarFormulario();

    component.enviar();

    expect(enviarMock.mock.calls[0][0]).not.toHaveProperty('sitioWeb');
  });

  it('should show a successful state after sending', () => {
    completarFormulario();

    component.enviar();

    expect(component.estado()).toBe('success');

    expect(component.mensajeEstado()).toContain('enviada correctamente');
  });

  it('should clear form values after success', () => {
    completarFormulario();

    component.enviar();

    expect(component.formulario.getRawValue()).toEqual({
      nombreCompleto: '',

      correoElectronico: '',

      telefono: '',

      asunto: '',

      mensaje: '',

      aceptaTratamientoDatos: false,

      sitioWeb: '',
    });
  });

  it('should clear the captcha token after success', () => {
    completarFormulario();

    component.enviar();

    expect(component.captchaToken()).toBeNull();

    expect(resetMock).toHaveBeenCalledWith(0);
  });

  it('should reset the submission attempt after success', () => {
    completarFormulario();

    component.enviar();

    expect(component.intentoEnvio()).toBe(false);
  });

  it('should preserve form values after a failed request', () => {
    enviarMock.mockReturnValue(
      throwError(() => new EmailjsSendError('Servicio no disponible', 503)),
    );

    completarFormulario();

    component.enviar();

    expect(component.formulario.getRawValue()).toEqual(datosValidos);
  });

  it('should show the controlled service error', () => {
    enviarMock.mockReturnValue(
      throwError(() => new EmailjsSendError('Servicio no disponible', 503)),
    );

    completarFormulario();

    component.enviar();

    expect(component.estado()).toBe('error');

    expect(component.mensajeEstado()).toBe('Servicio no disponible');
  });

  it('should clear the captcha after a failed request', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Network error')));

    completarFormulario();

    component.enviar();

    expect(component.captchaToken()).toBeNull();

    expect(resetMock).toHaveBeenCalledWith(0);
  });

  it('should not expose configuration error details', () => {
    enviarMock.mockReturnValue(
      throwError(() => new EmailjsConfigurationError('Internal configuration details')),
    );

    completarFormulario();

    component.enviar();

    expect(component.mensajeEstado()).not.toContain('Internal configuration details');
  });

  it('should handle unknown errors', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Unexpected error')));

    completarFormulario();

    component.enviar();

    expect(component.estado()).toBe('error');

    expect(component.mensajeEstado()).toContain('No fue posible enviar');
  });

  it('should enter sending state while awaiting a response', () => {
    const respuesta = new Subject<ResultadoEnvioContacto>();

    enviarMock.mockReturnValue(respuesta);

    completarFormulario();

    component.enviar();

    expect(component.estado()).toBe('sending');

    respuesta.next({ status: 200, text: 'OK' });

    respuesta.complete();
  });

  it('should disable the form while sending', () => {
    const respuesta = new Subject<ResultadoEnvioContacto>();

    enviarMock.mockReturnValue(respuesta);

    completarFormulario();

    component.enviar();

    expect(component.formulario.disabled).toBe(true);

    respuesta.next({ status: 200, text: 'OK' });

    respuesta.complete();
  });

  it('should prevent concurrent submissions', () => {
    const respuesta = new Subject<ResultadoEnvioContacto>();

    enviarMock.mockReturnValue(respuesta);

    completarFormulario();

    component.enviar();

    component.enviar();

    expect(enviarMock).toHaveBeenCalledTimes(1);

    respuesta.next({ status: 200, text: 'OK' });

    respuesta.complete();
  });

  it('should enable the form after success', () => {
    completarFormulario();

    component.enviar();

    expect(component.formulario.enabled).toBe(true);
  });

  it('should enable the form after failure', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Network error')));

    completarFormulario();

    component.enviar();

    expect(component.formulario.enabled).toBe(true);
  });

  it('should require a new captcha before retrying', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Network error')));

    completarFormulario();

    component.enviar();

    component.enviar();

    expect(enviarMock).toHaveBeenCalledTimes(1);
  });

  it('should allow retrying with a new captcha token', () => {
    enviarMock.mockReturnValueOnce(throwError(() => new Error('Network error')));

    completarFormulario();

    component.enviar();

    component.actualizarCaptcha('new-captcha-token');

    component.enviar();

    expect(enviarMock).toHaveBeenCalledTimes(2);

    expect(component.estado()).toBe('success');
  });

  it('should render the success message', () => {
    completarFormulario();

    component.enviar();

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.formulario-estado--success')?.textContent,
    ).toContain('enviada correctamente');
  });

  it('should render the error message', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Network error')));

    completarFormulario();

    component.enviar();

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.formulario-estado--error')).toBeTruthy();
  });

  it('should disable the submit button while sending', () => {
    const respuesta = new Subject<ResultadoEnvioContacto>();

    enviarMock.mockReturnValue(respuesta);

    completarFormulario();

    component.enviar();

    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    expect(button.disabled).toBe(true);

    respuesta.next({ status: 200, text: 'OK' });

    respuesta.complete();
  });

  it('should show the required field error', () => {
    component.enviar();

    expect(component.obtenerError('nombreCompleto')).toBe('Este campo es obligatorio.');
  });

  it('should show the invalid email error', () => {
    component.formulario.controls.correoElectronico.setValue('invalid-email');

    expect(component.obtenerError('correoElectronico')).toContain('correo electrónico válido');
  });

  it('should show the minimum length error', () => {
    component.formulario.controls.nombreCompleto.setValue('AB');

    expect(component.obtenerError('nombreCompleto')).toContain('3 caracteres');
  });

  it('should show the maximum length error', () => {
    component.formulario.controls.mensaje.setValue('A'.repeat(3001));

    expect(component.obtenerError('mensaje')).toContain('3000 caracteres');
  });

  it('should show the phone pattern error', () => {
    component.formulario.controls.telefono.setValue('invalid-phone');

    expect(component.obtenerError('telefono')).toContain('teléfono válido');
  });

  it('should not show errors for valid controls', () => {
    completarFormulario();

    expect(component.obtenerError('nombreCompleto')).toBe('');
  });

  it('should unsubscribe when destroyed during submission', () => {
    const respuesta = new Subject<ResultadoEnvioContacto>();

    enviarMock.mockReturnValue(respuesta);

    completarFormulario();

    component.enviar();

    fixture.destroy();

    expect(respuesta.observed).toBe(false);

    respuesta.next({ status: 200, text: 'OK' });

    expect(component.estado()).toBe('sending');
  });

  it('should reset the submitted state after success', () => {
    completarFormulario();

    const formDebugElement = fixture.debugElement.query(By.directive(FormGroupDirective));

    const directive = formDebugElement.injector.get(FormGroupDirective);

    directive.onSubmit(new Event('submit'));

    fixture.detectChanges();

    expect(directive.submitted).toBe(false);
  });

  it('should mark all controls as untouched after success', () => {
    completarFormulario();

    component.formulario.markAllAsTouched();

    component.enviar();

    expect(component.formulario.untouched).toBe(true);

    Object.values(component.formulario.controls).forEach((control) => {
      expect(control.untouched).toBe(true);
    });
  });

  it('should mark all controls as pristine after success', () => {
    completarFormulario();

    component.formulario.markAsDirty();

    component.enviar();

    expect(component.formulario.pristine).toBe(true);

    Object.values(component.formulario.controls).forEach((control) => {
      expect(control.pristine).toBe(true);
    });
  });

  it('should not display field validation errors after success', () => {
    completarFormulario();

    const formDebugElement = fixture.debugElement.query(By.directive(FormGroupDirective));

    const directive = formDebugElement.injector.get(FormGroupDirective);

    directive.onSubmit(new Event('submit'));

    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.mat-mdc-form-field-invalid');

    expect(errors.length).toBe(0);
  });

  it('should preserve the submitted state after failure', () => {
    enviarMock.mockReturnValue(throwError(() => new Error('Network error')));

    completarFormulario();

    const formDebugElement = fixture.debugElement.query(By.directive(FormGroupDirective));

    const directive = formDebugElement.injector.get(FormGroupDirective);

    directive.onSubmit(new Event('submit'));

    fixture.detectChanges();

    expect(directive.submitted).toBe(true);

    expect(component.formulario.getRawValue()).toEqual(datosValidos);
  });

  it('should validate required fields on a new submission attempt', () => {
    completarFormulario();

    const formDebugElement = fixture.debugElement.query(By.directive(FormGroupDirective));

    const directive = formDebugElement.injector.get(FormGroupDirective);

    directive.onSubmit(new Event('submit'));

    fixture.detectChanges();

    expect(directive.submitted).toBe(false);

    directive.onSubmit(new Event('submit'));

    fixture.detectChanges();

    expect(directive.submitted).toBe(true);

    expect(component.formulario.invalid).toBe(true);

    expect(component.formulario.controls.nombreCompleto.touched).toBe(true);

    expect(enviarMock).toHaveBeenCalledTimes(1);
  });
});
