import { inject, Injectable, Injector, signal } from '@angular/core';

import type { MatDialogRef } from '@angular/material/dialog';

import type { AfiliadoDetalle } from '../components/afiliado-detalle/afiliado-detalle';

import type { AfiliadoDialogData } from '../models/afiliado-dialog-data.model';

@Injectable({
  providedIn: 'root',
})
export class AfiliadoDialogService {
  private readonly injector = inject(Injector);

  private readonly opening = signal(false);

  private readonly openError = signal<string | null>(null);

  private activeDialog?: MatDialogRef<AfiliadoDetalle>;

  readonly isOpening = this.opening.asReadonly();

  readonly error = this.openError.asReadonly();

  async open(afiliadoId: string): Promise<void> {
    const id = afiliadoId.trim();

    if (!id) {
      return;
    }

    if (this.opening() || this.activeDialog) {
      return;
    }

    this.openError.set(null);
    this.opening.set(true);

    try {
      const [{ MatDialog }, { AfiliadoDetalle }] = await Promise.all([
        import('@angular/material/dialog'),
        import('../components/afiliado-detalle/afiliado-detalle'),
      ]);

      const dialog = this.injector.get(MatDialog);

      const dialogRef = dialog.open<AfiliadoDetalle, AfiliadoDialogData, void>(AfiliadoDetalle, {
        data: {
          afiliadoId: id,
        },

        width: '900px',
        maxWidth: '95vw',
        maxHeight: '90vh',

        disableClose: false,
        closeOnNavigation: true,

        autoFocus: 'dialog',
        restoreFocus: true,

        ariaLabel: 'Detalle del afiliado',
      });

      this.activeDialog = dialogRef;

      dialogRef.afterClosed().subscribe(() => {
        if (this.activeDialog === dialogRef) {
          this.activeDialog = undefined;
        }
      });
    } catch (error: unknown) {
      this.openError.set('No fue posible abrir el afiliado. Inténtalo nuevamente.');

      console.error('Error al abrir el diálogo del afiliado:', error);
    } finally {
      this.opening.set(false);
    }
  }

  clearError(): void {
    this.openError.set(null);
  }
}
