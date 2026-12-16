
import {
  inject,
  Injectable,
  Injector,
  signal
} from '@angular/core';

import type {
  MatDialogRef
} from '@angular/material/dialog';

import type {
  NoticiaDetalle
} from '../components/noticia-detalle/noticia-detalle';

import type {
  NoticiaDialogData
} from '../models/noticia-dialog-data.model';

@Injectable({
  providedIn: 'root'
})
export class NoticiaDialogService {

  private readonly injector = inject(Injector);

  private readonly opening = signal(false);

  private readonly openError = signal<string | null>(null);

  private activeDialog?: MatDialogRef<NoticiaDetalle>;

  readonly isOpening = this.opening.asReadonly();

  readonly error = this.openError.asReadonly();

  async open(noticiaId: string): Promise<void> {

    const id = noticiaId.trim();

    if (!id) {
      return;
    }

    if (this.opening() || this.activeDialog) {
      return;
    }

    this.openError.set(null);

    this.opening.set(true);

    try {

      const [
        { MatDialog },
        { NoticiaDetalle }
      ] = await Promise.all([
        import('@angular/material/dialog'),
        import('../components/noticia-detalle/noticia-detalle')
      ]);

      const dialog = this.injector.get(MatDialog);

      const dialogRef = dialog.open<
        NoticiaDetalle,
        NoticiaDialogData,
        void
      >(NoticiaDetalle, {

        data: {
          noticiaId: id
        },

        width: '900px',

        maxWidth: '95vw',

        maxHeight: '90vh',

        disableClose: false,

        closeOnNavigation: true,

        autoFocus: 'dialog',

        restoreFocus: true,

        ariaLabel: 'Detalle de la noticia'
      });

      this.activeDialog = dialogRef;

      dialogRef.afterClosed().subscribe(() => {

        if (this.activeDialog === dialogRef) {
          this.activeDialog = undefined;
        }

      });

    } catch (error: unknown) {

      this.openError.set(
        'No fue posible abrir la noticia. Inténtalo nuevamente.'
      );

      console.error(
        'Error al abrir el diálogo de noticia:',
        error
      );

    } finally {

      this.opening.set(false);

    }
  }

  clearError(): void {

    this.openError.set(null);

  }
}
