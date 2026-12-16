import { signal } from '@angular/core';

import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { BehaviorSubject } from 'rxjs';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Solicitudes } from './solicitudes';

import { PronunciamientosService } from './services/pronunciamientos.service';

import { PronunciamientoDialogService } from './services/pronunciamiento-dialog.service';

import type { RequestState } from '../shared/models/request-state.model';

import type { PronunciamientoResumen } from './models/pronunciamiento.model';

describe('Solicitudes', () => {
  let fixture: ComponentFixture<Solicitudes>;

  let component: Solicitudes;

  const state$ = new BehaviorSubject<
    RequestState<readonly PronunciamientoResumen[]>
  >({
    status: 'loading',
  });

  const opening = signal(false);

  const dialogError = signal<string | null>(null);

  const serviceMock = {
    getPronunciamientos: vi.fn(),
  };

  const dialogMock = {
    isOpening: opening.asReadonly(),
    error: dialogError.asReadonly(),
    open: vi.fn(),
    clearError: vi.fn(),
  };

  const pronunciamientos = [
    {
      id: 'pronunciamiento-1',
      nombre: 'Primer pronunciamiento',
    },
    {
      id: 'pronunciamiento-2',
      nombre: 'Segundo pronunciamiento',
    },
  ];

  beforeEach(async () => {
    vi.resetAllMocks();

    opening.set(false);

    dialogError.set(null);

    state$.next({
      status: 'loading',
    });

    serviceMock.getPronunciamientos.mockReturnValue(state$);

    dialogMock.open.mockResolvedValue(undefined);

    dialogMock.clearError.mockImplementation(() => {
      dialogError.set(null);
    });

    TestBed.configureTestingModule({
      imports: [Solicitudes],
    });

    TestBed.overrideProvider(PronunciamientosService, {
      useValue: serviceMock,
    });

    TestBed.overrideProvider(PronunciamientoDialogService, {
      useValue: dialogMock,
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(Solicitudes);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function render(
    state: RequestState<readonly PronunciamientoResumen[]>,
  ): void {
    state$.next(state);

    fixture.detectChanges();
  }

  function renderSuccess(): void {
    render({
      status: 'success',
      data: pronunciamientos,
    });
  }

  it('debe crear el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe consultar los pronunciamientos al iniciar', () => {
    expect(
      serviceMock.getPronunciamientos,
    ).toHaveBeenCalledTimes(1);
  });

  it('debe mostrar el estado de carga', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'Cargando pronunciamientos',
    );
  });

  it('debe mostrar una tarjeta por pronunciamiento', () => {
    renderSuccess();

    expect(
      fixture.nativeElement.querySelectorAll(
        '.pronunciamiento-card',
      ).length,
    ).toBe(2);
  });

  it('debe mostrar los nombres de los pronunciamientos', () => {
    renderSuccess();

    expect(fixture.nativeElement.textContent).toContain(
      'Primer pronunciamiento',
    );

    expect(fixture.nativeElement.textContent).toContain(
      'Segundo pronunciamiento',
    );
  });

  it('no debe cargar imágenes en el listado', () => {
    renderSuccess();

    expect(
      fixture.nativeElement.querySelector(
        '.pronunciamientos-list img',
      ),
    ).toBeNull();
  });

  it('debe abrir el pronunciamiento seleccionado', () => {
    renderSuccess();

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll(
        '.pronunciamiento-button',
      );

    buttons[1].click();

    expect(dialogMock.open).toHaveBeenCalledWith(
      'pronunciamiento-2',
    );
  });

  it('debe proporcionar un nombre accesible al botón', () => {
    renderSuccess();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector(
        '.pronunciamiento-button',
      );

    expect(button.getAttribute('aria-label')).toBe(
      'Ver pronunciamiento: Primer pronunciamiento',
    );

    expect(button.getAttribute('aria-haspopup')).toBe(
      'dialog',
    );
  });

  it('debe mostrar el estado vacío', () => {
    render({
      status: 'empty',
    });

    expect(fixture.nativeElement.textContent).toContain(
      'Actualmente no hay pronunciamientos publicados',
    );
  });

  it('debe mostrar errores de consulta', () => {
    render({
      status: 'error',
      message: 'Error de consulta',
    });

    expect(fixture.nativeElement.textContent).toContain(
      'Error de consulta',
    );
  });

  it('debe permitir reintentar la consulta', () => {
    render({
      status: 'error',
      message: 'Error de consulta',
    });

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.retry-button');

    button.click();

    expect(
      serviceMock.getPronunciamientos,
    ).toHaveBeenCalledTimes(2);
  });

  it('debe deshabilitar botones durante la apertura', () => {
    renderSuccess();

    opening.set(true);

    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll(
        '.pronunciamiento-button',
      );

    expect(
      Array.from(buttons).every((button) => button.disabled),
    ).toBe(true);
  });

  it('debe mostrar errores de apertura del diálogo', () => {
    renderSuccess();

    dialogError.set('Error al abrir el pronunciamiento');

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Error al abrir el pronunciamiento',
    );
  });

  it('debe permitir cerrar el mensaje de error', () => {
    dialogError.set('Error de apertura');

    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.btn-close');

    button.click();

    fixture.detectChanges();

    expect(dialogMock.clearError).toHaveBeenCalledTimes(1);

    expect(
      fixture.nativeElement.querySelector('.alert-warning'),
    ).toBeNull();
  });
});