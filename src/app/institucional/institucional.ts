
import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';

import {
  BehaviorSubject,
  switchMap
} from 'rxjs';

import {
  InstitucionalService
} from './services/institucional.service';

@Component({
  selector: 'app-institucional',
  imports: [AsyncPipe],
  templateUrl: './institucional.html',
  styleUrl: './institucional.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Institucional {

  private readonly institucionalService =
    inject(InstitucionalService);

  private readonly reload$ =
    new BehaviorSubject<void>(undefined);

  readonly expandedId =
    signal<string | null | undefined>(undefined);

  readonly misionVisionState$ = this.reload$.pipe(
    switchMap(() =>
      this.institucionalService.getMisionVision()
    )
  );

  isExpanded(id: string, firstId: string): boolean {

    const currentId = this.expandedId();

    return currentId === undefined
      ? id === firstId
      : currentId === id;
  }

  togglePanel(id: string, firstId: string): void {

    this.expandedId.set(
      this.isExpanded(id, firstId)
        ? null
        : id
    );
  }

  retry(): void {

    this.expandedId.set(undefined);

    this.reload$.next();
  }
}
