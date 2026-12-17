
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  signal
} from '@angular/core';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  BehaviorSubject
} from 'rxjs';

import {
  Afiliados
} from './afiliados';

import {
  AfiliadosService
} from './services/afiliados.service';

import {
  AfiliadoDialogService
} from './services/afiliado-dialog.service';

import type {
  AfiliadoResumen
} from './models/afiliado.model';

import type {
  RequestState
} from '../shared/models/request-state.model';

describe('Afiliados', () => {

  let component: Afiliados;
  let fixture: ComponentFixture<Afiliados>;

  const afiliado: AfiliadoResumen = {
    id: 'afiliado-001',
    nombre: 'Resguardo de prueba',
    logo: {
      id: 'logo-001',
      url: 'https://images.ctfassets.net/test/logo.png',
      titulo: 'Logo',
      descripcion: 'Logo institucional',
      contentType: 'image/png'
    }
  };

  const state$ = new BehaviorSubject<
    RequestState<readonly AfiliadoResumen[]>
  >({
    status: 'loading'
  });

  const serviceMock = {
    getAfiliados: vi.fn()
  };

  const dialogMock = {
    open: vi.fn(),
    clearError: vi.fn(),
    isOpening: signal(false),
    error: signal<string | null>(null)
  };

  function render(
    state: RequestState<readonly AfiliadoResumen[]>
  ): void {

    state$.next(state);

    fixture.detectChanges();

  }

  beforeEach(async () => {

    vi.resetAllMocks();

    state$.next({ status: 'loading' });

    serviceMock.getAfiliados.mockReturnValue(state$);

    dialogMock.open.mockResolvedValue(undefined);

    dialogMock.isOpening.set(false);
    dialogMock.error.set(null);

    await TestBed.configureTestingModule({
      imports: [Afiliados]
    }).compileComponents();

    TestBed.overrideProvider(
      AfiliadosService,
      { useValue: serviceMock }
    );

    TestBed.overrideProvider(
      AfiliadoDialogService,
      { useValue: dialogMock }
    );

    fixture = TestBed.createComponent(Afiliados);
    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('debe crear el componente', () => {

    expect(component).toBeTruthy();

  });

  it('debe consultar afiliados al renderizar', () => {

    expect(serviceMock.getAfiliados)
      .toHaveBeenCalledTimes(1);

  });

  it('debe mostrar el estado de carga', () => {

    expect(fixture.nativeElement.textContent)
      .toContain('Cargando afiliados');

  });

  it('debe mostrar el nombre del afiliado', () => {

    render({
      status: 'success',
      data: [afiliado]
    });

    expect(fixture.nativeElement.textContent)
      .toContain(afiliado.nombre);

  });

  it('debe mostrar un boton por afiliado', () => {

    render({
      status: 'success',
      data: [
        afiliado,
        {
          ...afiliado,
          id: 'afiliado-002',
          nombre: 'Segundo afiliado'
        }
      ]
    });

    expect(
      fixture.nativeElement.querySelectorAll(
        '.afiliado-button'
      ).length
    ).toBe(2);

  });

  it('debe abrir el dialogo con el identificador', () => {

    render({
      status: 'success',
      data: [afiliado]
    });

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector(
        '.afiliado-button'
      );

    button.click();

    expect(dialogMock.open)
      .toHaveBeenCalledWith(afiliado.id);

  });

  it('debe mostrar el logo optimizado', () => {

    render({
      status: 'success',
      data: [afiliado]
    });

    const image: HTMLImageElement =
      fixture.nativeElement.querySelector(
        '.afiliado-logo img'
      );

    expect(image).toBeTruthy();

    expect(image.src).toContain('w=240');

    expect(image.src).toContain('fm=webp');

  });

  it('debe manejar un logo ausente', () => {

    render({
      status: 'success',
      data: [{ ...afiliado, logo: null }]
    });

    expect(
      fixture.nativeElement.querySelector(
        '.afiliado-logo img'
      )
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('.bi-image')
    ).toBeTruthy();

  });

  it('debe ocultar un logo que no carga', () => {

    render({
      status: 'success',
      data: [afiliado]
    });

    const image: HTMLImageElement =
      fixture.nativeElement.querySelector(
        '.afiliado-logo img'
      );

    image.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '.afiliado-logo img'
      )
    ).toBeNull();

  });

  it('debe mostrar el estado vacio', () => {

    render({ status: 'empty' });

    expect(fixture.nativeElement.textContent)
      .toContain('No hay afiliados disponibles');

  });

  it('debe mostrar el estado de error', () => {

    render({
      status: 'error',
      message: 'Error de consulta'
    });

    expect(fixture.nativeElement.textContent)
      .toContain('Error de consulta');

  });

  it('debe permitir reintentar la consulta', () => {

    render({
      status: 'error',
      message: 'Error de consulta'
    });

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector(
        '.retry-button'
      );

    button.click();

    expect(serviceMock.getAfiliados)
      .toHaveBeenCalledTimes(2);

  });

  it('debe deshabilitar botones al abrir un dialogo', () => {

    render({
      status: 'success',
      data: [afiliado]
    });

    dialogMock.isOpening.set(true);

    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector(
        '.afiliado-button'
      );

    expect(button.disabled).toBe(true);

  });

  it('debe mostrar errores de apertura', () => {

    dialogMock.error.set('Error al abrir el diálogo');

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('Error al abrir el diálogo');

  });

  it('debe permitir limpiar errores de apertura', () => {

    dialogMock.error.set('Error al abrir el diálogo');

    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.btn-close');

    button.click();

    expect(dialogMock.clearError)
      .toHaveBeenCalledTimes(1);

  });

});
