import { TestBed } from '@angular/core/testing';

import { MatDialog } from '@angular/material/dialog';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Subject } from 'rxjs';

import { AfiliadoDialogService } from './afiliado-dialog.service';

import { AfiliadoDetalle } from '../components/afiliado-detalle/afiliado-detalle';

describe('AfiliadoDialogService', () => {
  let service: AfiliadoDialogService;

  let closed$: Subject<void>;

  const dialogMock = {
    open: vi.fn(),
  };

  const dialogFactory = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();

    closed$ = new Subject<void>();

    dialogMock.open.mockReturnValue({
      afterClosed: () => closed$.asObservable(),
    });

    dialogFactory.mockReturnValue(dialogMock);

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(MatDialog, {
      useFactory: dialogFactory,
    });

    service = TestBed.inject(AfiliadoDialogService);
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('no debe resolver MatDialog al crear el servicio', () => {
    expect(dialogFactory).not.toHaveBeenCalled();
  });

  it('debe rechazar identificadores vacios', async () => {
    await service.open('   ');

    expect(dialogFactory).not.toHaveBeenCalled();

    expect(dialogMock.open).not.toHaveBeenCalled();
  });

  it('debe abrir el componente correcto', async () => {
    await service.open('afiliado-001');

    expect(dialogMock.open).toHaveBeenCalledWith(
      AfiliadoDetalle,

      expect.objectContaining({
        data: {
          afiliadoId: 'afiliado-001',
        },
      }),
    );
  });

  it('debe limpiar espacios del identificador', async () => {
    await service.open('  afiliado-001  ');

    expect(dialogMock.open).toHaveBeenCalledWith(
      AfiliadoDetalle,

      expect.objectContaining({
        data: {
          afiliadoId: 'afiliado-001',
        },
      }),
    );
  });

  it('debe configurar dimensiones responsivas', async () => {
    await service.open('afiliado-001');

    expect(dialogMock.open).toHaveBeenCalledWith(
      AfiliadoDetalle,

      expect.objectContaining({
        width: '900px',
        maxWidth: '95vw',
        maxHeight: '90vh',
        disableClose: false,
        restoreFocus: true,
        closeOnNavigation: true,
      }),
    );
  });

  it('debe indicar que esta abriendo el dialogo', async () => {
    const opening = service.open('afiliado-001');

    expect(service.isOpening()).toBe(true);

    await opening;

    expect(service.isOpening()).toBe(false);
  });

  it('debe evitar aperturas simultaneas', async () => {
    await Promise.all([service.open('afiliado-001'), service.open('afiliado-002')]);

    expect(dialogMock.open).toHaveBeenCalledTimes(1);
  });

  it('debe evitar abrir otro dialogo mientras existe uno activo', async () => {
    await service.open('afiliado-001');

    await service.open('afiliado-002');

    expect(dialogMock.open).toHaveBeenCalledTimes(1);
  });

  it('debe permitir abrir otro dialogo despues de cerrar', async () => {
    await service.open('afiliado-001');

    closed$.next();

    closed$.complete();

    await service.open('afiliado-002');

    expect(dialogMock.open).toHaveBeenCalledTimes(2);
  });

  it('debe manejar errores de apertura', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Error de apertura');
      });

      await service.open('afiliado-001');

      expect(service.error()).toContain('No fue posible abrir el afiliado');

      expect(service.isOpening()).toBe(false);
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it('debe permitir limpiar el error', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Error de apertura');
      });

      await service.open('afiliado-001');

      service.clearError();

      expect(service.error()).toBeNull();
    } finally {
      consoleSpy.mockRestore();
    }
  });
});
