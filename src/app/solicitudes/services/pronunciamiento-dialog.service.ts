import { inject, Injectable, Injector, signal } from '@angular/core';

import type { MatDialogRef } from '@angular/material/dialog';

import type { PronunciamientoDetalle } from '../components/pronunciamiento-detalle/pronunciamiento-detalle';

import type { PronunciamientoDialogData } from '../models/pronunciamiento-dialog-data.model';

@Injectable({
  providedIn: 'root',
})
export class PronunciamientoDialogService {
  private readonly injector = inject(Injector);

  private readonly opening = signal(false);

  private readonly openError = signal<string | null>(null);

  private activeDialog?: MatDialogRef<PronunciamientoDetalle>;

  readonly isOpening = this.opening.asReadonly();

  readonly error = this.openError.asReadonly();

  async open(pronunciamientoId: string): Promise<void> {
    const id = pronunciamientoId.trim();

    if (!id || this.opening() || this.activeDialog) {
      return;
    }

    this.openError.set(null);

    this.opening.set(true);

    try {
      const [{ MatDialog }, { PronunciamientoDetalle }] = await Promise.all([
        import('@angular/material/dialog'),

        import('../components/pronunciamiento-detalle/pronunciamiento-detalle'),
      ]);

      const dialog = this.injector.get(MatDialog);

      const dialogRef = dialog.open<PronunciamientoDetalle, PronunciamientoDialogData, void>(
        PronunciamientoDetalle,
        {
          data: {
            pronunciamientoId: id,
          },

          width: '1200px',
          maxWidth: '95vw',
          maxHeight: '95vh',

          disableClose: false,
          closeOnNavigation: true,
          autoFocus: 'dialog',
          restoreFocus: true,

          ariaLabel: 'Detalle del pronunciamiento',
        },
      );

      this.activeDialog = dialogRef;

      dialogRef.afterClosed().subscribe(() => {
        if (this.activeDialog === dialogRef) {
          this.activeDialog = undefined;
        }
      });
    } catch (error) {
      this.openError.set('No fue posible abrir el pronunciamiento. Inténtalo nuevamente.');

      console.error('Error al abrir el pronunciamiento:', error);
    } finally {
      this.opening.set(false);
    }
  }

  clearError(): void {
    this.openError.set(null);
  }
}
