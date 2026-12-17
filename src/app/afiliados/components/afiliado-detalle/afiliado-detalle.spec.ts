import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BehaviorSubject } from 'rxjs';

import { AfiliadoDetalle } from './afiliado-detalle';

import { AfiliadosService } from '../../services/afiliados.service';

import type { AfiliadoDetalle as AfiliadoDetalleModel } from '../../models/afiliado.model';

import type { RequestState } from '../../../shared/models/request-state.model';

describe('AfiliadoDetalle', () => {
  let fixture: ComponentFixture<AfiliadoDetalle>;

  const afiliado: AfiliadoDetalleModel = {
    id: 'afiliado-001',
    nombre: 'Resguardo de prueba',
    contenido: 'Primer párrafo.\n\nSegundo párrafo.',
    logo: {
      id: 'logo-001',
      url: 'https://images.ctfassets.net/test/logo.png',
      titulo: 'Logo',
      descripcion: 'Logo institucional',
      contentType: 'image/png',
    },
  };

  const state$ = new BehaviorSubject<RequestState<AfiliadoDetalleModel>>({
    status: 'loading',
  });

  const serviceMock = {
    getAfiliadoDetalle: vi.fn(),
  };

  const dialogRefMock = {
    close: vi.fn(),
  };

  function render(state: RequestState<AfiliadoDetalleModel>): void {
    state$.next(state);

    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.resetAllMocks();

    state$.next({ status: 'loading' });

    serviceMock.getAfiliadoDetalle.mockReturnValue(state$);

    await TestBed.configureTestingModule({
      imports: [AfiliadoDetalle],

      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            afiliadoId: 'afiliado-001',
          },
        },
        {
          provide: MatDialogRef,
          useValue: dialogRefMock,
        },
      ],
    }).compileComponents();

    TestBed.overrideProvider(AfiliadosService, { useValue: serviceMock });

    fixture = TestBed.createComponent(AfiliadoDetalle);

    fixture.detectChanges();
  });

  it('debe crear el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe consultar el afiliado recibido', () => {
    expect(serviceMock.getAfiliadoDetalle).toHaveBeenCalledWith('afiliado-001');
  });

  it('debe mostrar el estado de carga', () => {
    expect(fixture.nativeElement.textContent).toContain('Cargando información del afiliado');
  });

  it('debe mostrar el nombre completo', () => {
    render({
      status: 'success',
      data: afiliado,
    });

    expect(fixture.nativeElement.querySelector('.afiliado-nombre').textContent.trim()).toBe(
      afiliado.nombre,
    );
  });

  it('debe mostrar el contenido y conservar saltos de linea', () => {
    render({
      status: 'success',
      data: afiliado,
    });

    expect(fixture.nativeElement.querySelector('.afiliado-contenido').textContent).toBe(
      afiliado.contenido,
    );
  });

  it('debe presentar el contenido como texto plano', () => {
    render({
      status: 'success',
      data: {
        ...afiliado,
        contenido: '<strong>Texto</strong>',
      },
    });

    const content: HTMLElement = fixture.nativeElement.querySelector('.afiliado-contenido');

    expect(content.textContent).toBe('<strong>Texto</strong>');

    expect(content.querySelector('strong')).toBeNull();
  });

  it('debe mostrar el logo optimizado', () => {
    render({
      status: 'success',
      data: afiliado,
    });

    const image: HTMLImageElement = fixture.nativeElement.querySelector('.afiliado-logo img');

    expect(image.src).toContain('w=480');

    expect(image.src).toContain('fm=webp');
  });

  it('debe permitir un logo no disponible', () => {
    render({
      status: 'success',
      data: { ...afiliado, logo: null },
    });

    expect(fixture.nativeElement.querySelector('.afiliado-logo img')).toBeNull();
  });

  it('debe ocultar un logo que no carga', () => {
    render({
      status: 'success',
      data: afiliado,
    });

    const image: HTMLImageElement = fixture.nativeElement.querySelector('.afiliado-logo img');

    image.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.afiliado-logo img')).toBeNull();
  });

  it('debe mostrar el estado vacio', () => {
    render({ status: 'empty' });

    expect(fixture.nativeElement.textContent).toContain('No hay información disponible');
  });

  it('debe mostrar errores de consulta', () => {
    render({
      status: 'error',
      message: 'Error de consulta',
    });

    expect(fixture.nativeElement.textContent).toContain('Error de consulta');
  });

  it('debe permitir reintentar', () => {
    render({
      status: 'error',
      message: 'Error de consulta',
    });

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.retry-button');

    button.click();

    expect(serviceMock.getAfiliadoDetalle).toHaveBeenCalledTimes(2);
  });

  it('debe disponer de un boton para cerrar', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.dialog-close-button');

    expect(button.textContent?.trim()).toBe('Cerrar');
  });

  it('debe disponer de un cierre accesible en el encabezado', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.dialog-close');

    expect(button.getAttribute('aria-label')).toBe('Cerrar detalle del afiliado');
  });
});
