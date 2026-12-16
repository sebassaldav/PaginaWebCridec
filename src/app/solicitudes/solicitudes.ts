import { AsyncPipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { BehaviorSubject, switchMap } from 'rxjs';

import { PronunciamientosService } from './services/pronunciamientos.service';

import { PronunciamientoDialogService } from './services/pronunciamiento-dialog.service';

@Component({
  selector: 'app-solicitudes',

  imports: [AsyncPipe],

  templateUrl: './solicitudes.html',

  styleUrl: './solicitudes.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Solicitudes {
  private readonly pronunciamientosService = inject(PronunciamientosService);

  private readonly dialogService = inject(PronunciamientoDialogService);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly isOpeningDialog = this.dialogService.isOpening;

  readonly dialogError = this.dialogService.error;

  readonly pronunciamientosState$ = this.reload$.pipe(
    switchMap(() => this.pronunciamientosService.getPronunciamientos()),
  );

  abrirPronunciamiento(id: string): void {
    void this.dialogService.open(id);
  }

  retry(): void {
    this.reload$.next();
  }

  clearDialogError(): void {
    this.dialogService.clearError();
  }
}
