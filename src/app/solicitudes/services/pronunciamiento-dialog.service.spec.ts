import { TestBed } from '@angular/core/testing';

import { MatDialog } from '@angular/material/dialog';

import { Subject } from 'rxjs';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PronunciamientoDialogService } from './pronunciamiento-dialog.service';

import { PronunciamientoDetalle } from '../components/pronunciamiento-detalle/pronunciamiento-detalle';

describe('PronunciamientoDialogService', () => {
  let service: PronunciamientoDialogService;

  let closed$: Subject<void>;

  const dialogMock = {
    open: vi.fn(),
  };

  const dialogFactory = vi.fn(() => dialogMock);

  beforeEach(() => {
    vi.clearAllMocks();

    closed$ = new Subject<void>();

    dialogMock.open.mockReset();

    dialogMock.open.mockReturnValue({
      afterClosed: () => closed$.asObservable(),
    });

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(MatDialog, {
      useFactory: dialogFactory,
    });

    service = TestBed.inject(
      PronunciamientoDialogService,
    );
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('no debe resolver MatDialog antes de abrir', () => {
    expect(dialogFactory).not.toHaveBeenCalled();
  });

  it('debe ignorar identificadores vacíos', async () => {
    await service.open('   ');

    expect(dialogMock.open).not.toHaveBeenCalled();
  });

  it('debe abrir el componente de detalle', async () => {
    await service.open('pronunciamiento-1');

    expect(dialogMock.open).toHaveBeenCalledWith(
      PronunciamientoDetalle,
      expect.objectContaining({
        data: {
          pronunciamientoId: 'pronunciamiento-1',
        },
      }),
    );
  });

  it('debe utilizar las dimensiones para posters', async () => {
    await service.open('pronunciamiento-1');

    expect(dialogMock.open).toHaveBeenCalledWith(
      PronunciamientoDetalle,
      expect.objectContaining({
        width: '1200px',
        maxWidth: '95vw',
        maxHeight: '95vh',
        disableClose: false,
        closeOnNavigation: true,
      }),
    );
  });

  it('debe eliminar espacios del identificador', async () => {
    await service.open('  pronunciamiento-1  ');

    expect(dialogMock.open).toHaveBeenCalledWith(
      PronunciamientoDetalle,
      expect.objectContaining({
        data: {
          pronunciamientoId: 'pronunciamiento-1',
        },
      }),
    );
  });

  it('debe indicar el estado de apertura', async () => {
    const opening = service.open('pronunciamiento-1');

    expect(service.isOpening()).toBe(true);

    await opening;

    expect(service.isOpening()).toBe(false);
  });

  it('debe impedir aperturas simultáneas', async () => {
    await Promise.all([
      service.open('pronunciamiento-1'),
      service.open('pronunciamiento-2'),
    ]);

    expect(dialogMock.open).toHaveBeenCalledTimes(1);
  });

  it('debe impedir otro diálogo mientras exista uno activo', async () => {
    await service.open('pronunciamiento-1');

    await service.open('pronunciamiento-2');

    expect(dialogMock.open).toHaveBeenCalledTimes(1);
  });

  it('debe permitir abrir otro después de cerrar', async () => {
    await service.open('pronunciamiento-1');

    closed$.next();

    closed$.complete();

    await service.open('pronunciamiento-2');

    expect(dialogMock.open).toHaveBeenCalledTimes(2);
  });

  it('debe manejar errores de apertura', async () => {
    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    try {
      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Error de apertura');
      });

      await service.open('pronunciamiento-1');

      expect(service.error()).toContain(
        'No fue posible abrir el pronunciamiento',
      );

      expect(service.isOpening()).toBe(false);

    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('debe permitir limpiar el error', async () => {
    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    try {
      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Error de apertura');
      });

      await service.open('pronunciamiento-1');

      service.clearError();

      expect(service.error()).toBeNull();

    } finally {
      consoleSpy.mockRestore();
    }
  });
});