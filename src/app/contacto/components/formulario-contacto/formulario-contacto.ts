import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatButtonModule } from '@angular/material/button';

import { MatFormFieldModule } from '@angular/material/form-field';

import { MatInputModule } from '@angular/material/input';

import { MatCheckboxModule } from '@angular/material/checkbox';

import { finalize } from 'rxjs';

import {
  EmailjsService,
  EmailjsSendError,
  EmailjsValidationError,
} from '../../../core/emailjs/emailjs.service';

import { CONTACTO_LIMITES, SolicitudContactoEnvio } from '../../models/solicitud-contacto.model';

import { Recaptcha } from '../recaptcha/recaptcha';

export type EstadoEnvioContacto = 'idle' | 'sending' | 'success' | 'error';

function longitudMinimaNormalizada(min: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();

    if (value.length === 0) {
      return { required: true };
    }

    return value.length < min
      ? {
          minlength: {
            requiredLength: min,
            actualLength: value.length,
          },
        }
      : null;
  };
}

@Component({
  selector: 'app-formulario-contacto',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    Recaptcha,
  ],
  templateUrl: './formulario-contacto.html',
  styleUrl: './formulario-contacto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormularioContacto {
  private readonly fb = inject(FormBuilder);

  private readonly emailjsService = inject(EmailjsService);

  private readonly destroyRef = inject(DestroyRef);

  private readonly recaptcha = viewChild(Recaptcha);

  private readonly formularioDirective = viewChild(FormGroupDirective);

  readonly limites = CONTACTO_LIMITES;

  readonly estado = signal<EstadoEnvioContacto>('idle');

  readonly mensajeEstado = signal<string | null>(null);

  readonly captchaToken = signal<string | null>(null);

  readonly intentoEnvio = signal(false);

  readonly formulario = this.fb.nonNullable.group({
    nombreCompleto: [
      '',
      [
        Validators.required,
        longitudMinimaNormalizada(CONTACTO_LIMITES.nombreCompleto.min),
        Validators.maxLength(CONTACTO_LIMITES.nombreCompleto.max),
      ],
    ],

    correoElectronico: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(CONTACTO_LIMITES.correoElectronico.max),
      ],
    ],

    telefono: [
      '',
      [Validators.maxLength(CONTACTO_LIMITES.telefono.max), Validators.pattern(/^[+0-9\s().-]*$/)],
    ],

    asunto: [
      '',
      [
        Validators.required,
        longitudMinimaNormalizada(CONTACTO_LIMITES.asunto.min),
        Validators.maxLength(CONTACTO_LIMITES.asunto.max),
        Validators.pattern(/^[^\r\n]*$/),
      ],
    ],

    mensaje: [
      '',
      [
        Validators.required,
        longitudMinimaNormalizada(CONTACTO_LIMITES.mensaje.min),
        Validators.maxLength(CONTACTO_LIMITES.mensaje.max),
      ],
    ],

    aceptaTratamientoDatos: [false, Validators.requiredTrue],

    sitioWeb: [''],
  });

  actualizarCaptcha(token: string | null): void {
    this.captchaToken.set(token?.trim() || null);
  }

  enviar(): void {
    if (this.estado() === 'sending') {
      return;
    }

    this.intentoEnvio.set(true);

    this.mensajeEstado.set(null);

    this.estado.set('idle');

    this.formulario.markAllAsTouched();

    this.normalizarCampos();

    const valores = this.formulario.getRawValue();

    if (valores.sitioWeb.trim()) {
      this.estado.set('error');

      this.mensajeEstado.set('No fue posible procesar la solicitud.');

      this.restablecerCaptcha();

      return;
    }

    const token = this.captchaToken();

    if (this.formulario.invalid || !token) {
      return;
    }

    const solicitud: SolicitudContactoEnvio = {
      nombreCompleto: valores.nombreCompleto,

      correoElectronico: valores.correoElectronico,

      telefono: valores.telefono,

      asunto: valores.asunto,

      mensaje: valores.mensaje,

      aceptaTratamientoDatos: valores.aceptaTratamientoDatos,

      captchaToken: token,
    };

    this.estado.set('sending');

    this.formulario.disable();

    this.emailjsService
      .enviarSolicitud(solicitud)
      .pipe(
        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          if (this.destroyRef.destroyed) {
            return;
          }

          this.formulario.enable();

          this.restablecerCaptcha();
        }),
      )
      .subscribe({
        next: () => {
          this.restablecerFormulario();

          this.estado.set('success');

          this.mensajeEstado.set(
            'Tu solicitud fue enviada correctamente. Gracias por comunicarte con nosotros.',
          );
        },

        error: (error: unknown) => {
          this.estado.set('error');

          this.mensajeEstado.set(this.obtenerMensajeError(error));
        },
      });
  }

  obtenerError(campo: keyof typeof this.formulario.controls): string {
    const control = this.formulario.controls[campo];

    if (!control.errors) {
      return '';
    }

    if (control.hasError('required')) {
      return campo === 'aceptaTratamientoDatos'
        ? 'Debes aceptar el tratamiento de datos personales.'
        : 'Este campo es obligatorio.';
    }

    if (control.hasError('email')) {
      return 'Ingresa un correo electrónico válido.';
    }

    if (control.hasError('minlength')) {
      const min = control.getError('minlength').requiredLength;

      return `Ingresa al menos ${min} caracteres.`;
    }

    if (control.hasError('maxlength')) {
      const max = control.getError('maxlength').requiredLength;

      return `No puedes superar ${max} caracteres.`;
    }

    if (control.hasError('pattern')) {
      return campo === 'telefono'
        ? 'Ingresa un número de teléfono válido.'
        : 'El formato del campo no es válido.';
    }

    return 'Verifica la información ingresada.';
  }

  private normalizarCampos(): void {
    const valores = this.formulario.getRawValue();

    this.formulario.patchValue({
      nombreCompleto: valores.nombreCompleto.trim(),

      correoElectronico: valores.correoElectronico.trim(),

      telefono: valores.telefono.trim(),

      asunto: valores.asunto.trim(),

      mensaje: valores.mensaje.trim(),
    });
  }

  private restablecerCaptcha(): void {
    this.captchaToken.set(null);

    this.recaptcha()?.restablecer();
  }

  private obtenerMensajeError(error: unknown): string {
    if (error instanceof EmailjsSendError || error instanceof EmailjsValidationError) {
      return error.message;
    }

    return 'No fue posible enviar tu solicitud. Inténtalo nuevamente más tarde.';
  }

  private restablecerFormulario(): void {
    const directive = this.formularioDirective();

    if (directive) {
      directive.resetForm();
    } else {
      this.formulario.reset();
    }

    this.intentoEnvio.set(false);
  }
}
