
import { TestBed } from '@angular/core/testing';

import { MatDialog } from '@angular/material/dialog';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { Subject } from 'rxjs';

import { NoticiaDialogService } from './noticia-dialog.service';

describe('NoticiaDialogService', () => {

  let service: NoticiaDialogService;

  let closed$: Subject<void>;

  const dialogMock = {
    open: vi.fn()
  };

  const dialogFactory = vi.fn();

  beforeEach(() => {

    vi.resetAllMocks();

    closed$ = new Subject<void>();

    dialogMock.open.mockReturnValue({
      afterClosed: () => closed$.asObservable()
    });

    dialogFactory.mockReturnValue(dialogMock);

    TestBed.configureTestingModule({
      providers: [
        NoticiaDialogService
      ]
    });

    TestBed.overrideProvider(MatDialog, {
      useFactory: dialogFactory
    });

    service = TestBed.inject(NoticiaDialogService);

  });

  it('should create the service', () => {

    expect(service).toBeTruthy();

  });

  it('should not open a dialog during initialization', () => {

    expect(dialogMock.open).not.toHaveBeenCalled();

    expect(service.isOpening()).toBe(false);

  });

  it('should not resolve MatDialog during initialization', () => {

    expect(dialogFactory).not.toHaveBeenCalled();

  });

  it('should resolve MatDialog only when opening a news detail', async () => {

    expect(dialogFactory).not.toHaveBeenCalled();

    await service.open('noticia-001');

    expect(dialogFactory).toHaveBeenCalledTimes(1);

    expect(dialogMock.open).toHaveBeenCalledTimes(1);

  });

  it('should open the selected news detail', async () => {

    const { NoticiaDetalle } = await import(
      '../components/noticia-detalle/noticia-detalle'
    );

    await service.open('noticia-001');

    expect(dialogMock.open).toHaveBeenCalledTimes(1);

    expect(dialogMock.open).toHaveBeenCalledWith(
      NoticiaDetalle,
      expect.objectContaining({
        data: {
          noticiaId: 'noticia-001'
        }
      })
    );

  });

  it('should provide responsive dialog dimensions', async () => {

    await service.open('noticia-001');

    expect(dialogMock.open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        width: '900px',
        maxWidth: '95vw',
        maxHeight: '90vh'
      })
    );

  });

  it('should provide accessible dialog configuration', async () => {

    await service.open('noticia-001');

    expect(dialogMock.open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        disableClose: false,
        closeOnNavigation: true,
        restoreFocus: true,
        autoFocus: 'dialog',
        ariaLabel: 'Detalle de la noticia'
      })
    );

  });

  it('should trim the news identifier', async () => {

    await service.open('  noticia-001  ');

    expect(dialogMock.open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: {
          noticiaId: 'noticia-001'
        }
      })
    );

  });

  it('should ignore an empty news identifier', async () => {

    await service.open('   ');

    expect(dialogMock.open).not.toHaveBeenCalled();

  });

  it('should not resolve MatDialog for an empty identifier', async () => {

    await service.open('   ');

    expect(dialogFactory).not.toHaveBeenCalled();

    expect(service.isOpening()).toBe(false);

    expect(service.error()).toBeNull();

  });

  it('should expose the opening state', async () => {

    const pending = service.open('noticia-001');

    expect(service.isOpening()).toBe(true);

    await pending;

    expect(service.isOpening()).toBe(false);

  });

  it('should prevent concurrent dialog openings', async () => {

    await Promise.all([
      service.open('noticia-001'),
      service.open('noticia-002')
    ]);

    expect(dialogMock.open).toHaveBeenCalledTimes(1);

  });

  it('should prevent another dialog while one is active', async () => {

    await service.open('noticia-001');

    await service.open('noticia-002');

    expect(dialogMock.open).toHaveBeenCalledTimes(1);

  });

  it('should allow another dialog after closing', async () => {

    await service.open('noticia-001');

    closed$.next();

    closed$.complete();

    const secondClosed$ = new Subject<void>();

    dialogMock.open.mockReturnValue({
      afterClosed: () => secondClosed$.asObservable()
    });

    await service.open('noticia-002');

    expect(dialogMock.open).toHaveBeenCalledTimes(2);

    expect(dialogMock.open).toHaveBeenLastCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: {
          noticiaId: 'noticia-002'
        }
      })
    );

  });

  it('should reuse the resolved MatDialog instance', async () => {

    await service.open('noticia-001');

    closed$.next();

    closed$.complete();

    const secondClosed$ = new Subject<void>();

    dialogMock.open.mockReturnValue({
      afterClosed: () => secondClosed$.asObservable()
    });

    await service.open('noticia-002');

    expect(dialogFactory).toHaveBeenCalledTimes(1);

    expect(dialogMock.open).toHaveBeenCalledTimes(2);

  });

  it('should handle dialog opening errors', async () => {

    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    try {

      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Dialog error');
      });

      await service.open('noticia-001');

      expect(service.error()).toBe(
        'No fue posible abrir la noticia. Inténtalo nuevamente.'
      );

      expect(service.isOpening()).toBe(false);

    } finally {

      consoleSpy.mockRestore();

    }
  });

  it('should allow retry after an opening error', async () => {

    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    try {

      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Dialog error');
      });

      await service.open('noticia-001');

      await service.open('noticia-001');

      expect(dialogMock.open).toHaveBeenCalledTimes(2);

      expect(service.error()).toBeNull();

      expect(service.isOpening()).toBe(false);

    } finally {

      consoleSpy.mockRestore();

    }
  });

  it('should clear an opening error', async () => {

    const consoleSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    try {

      dialogMock.open.mockImplementationOnce(() => {
        throw new Error('Dialog error');
      });

      await service.open('noticia-001');

      service.clearError();

      expect(service.error()).toBeNull();

    } finally {

      consoleSpy.mockRestore();

    }
  });

});
