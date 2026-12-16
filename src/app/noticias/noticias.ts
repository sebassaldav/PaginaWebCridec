
import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';

import {
  MatPaginatorIntl,
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';

import {
  BehaviorSubject,
  distinctUntilChanged,
  filter,
  switchMap,
  tap
} from 'rxjs';

import {
  NoticiasService
} from './services/noticias.service';

import {
  NoticiaCard
} from './components/noticia-card/noticia-card';

import {
  createSpanishPaginatorIntl
} from '../shared/config/paginator-intl';

interface NewsPagination {

  readonly pageIndex: number;

  readonly pageSize: number;

  readonly revision: number;
}

@Component({
  selector: 'app-noticias',

  imports: [
    AsyncPipe,
    MatPaginatorModule,
    NoticiaCard
  ],

  providers: [
    {
      provide: MatPaginatorIntl,
      useFactory: createSpanishPaginatorIntl
    }
  ],

  templateUrl: './noticias.html',

  styleUrl: './noticias.scss',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Noticias {

  private readonly noticiasService =
    inject(NoticiasService);

  readonly pageSizeOptions = [3, 6, 9, 12];

  private readonly pagination$ =
    new BehaviorSubject<NewsPagination>({
      pageIndex: 0,
      pageSize: 9,
      revision: 0
    });

  readonly pageIndex = signal(0);

  readonly pageSize = signal(9);

  readonly totalNoticias = signal(0);

  readonly noticiaSeleccionada =
    signal<string | null>(null);

  readonly noticiasState$ =
    this.pagination$.pipe(

      distinctUntilChanged(
        (previous, current) =>
          previous.pageIndex === current.pageIndex &&
          previous.pageSize === current.pageSize &&
          previous.revision === current.revision
      ),

      switchMap(pagination =>

        this.noticiasService.getNewsPage(
          pagination.pageIndex,
          pagination.pageSize
        ).pipe(

          filter(state => {

            if (state.status !== 'success') {
              return true;
            }

            const { total, items } = state.data;

            const lastPageIndex = Math.max(
              0,
              Math.ceil(
                total / pagination.pageSize
              ) - 1
            );

            if (
              items.length === 0 &&
              total > 0 &&
              pagination.pageIndex > lastPageIndex
            ) {

              this.updatePagination(
                lastPageIndex,
                pagination.pageSize
              );

              return false;
            }

            return true;
          }),

          tap(state => {

            if (state.status === 'success') {

              this.totalNoticias.set(
                state.data.total
              );
            }

            if (state.status === 'empty') {

              this.totalNoticias.set(0);

              this.pageIndex.set(0);
            }
          })
        )
      )
    );

  onPageChange(event: PageEvent): void {

    const sizeChanged =
      event.pageSize !== this.pageSize();

    this.updatePagination(
      sizeChanged ? 0 : event.pageIndex,
      event.pageSize
    );
  }

  retryNews(): void {

    this.updatePagination(
      this.pageIndex(),
      this.pageSize(),
      true
    );
  }

  abrirNoticia(noticiaId: string): void {

    this.noticiaSeleccionada.set(noticiaId);
  }

  private updatePagination(
    pageIndex: number,
    pageSize: number,
    forceReload = false
  ): void {

    const current = this.pagination$.value;

    this.pageIndex.set(pageIndex);

    this.pageSize.set(pageSize);

    this.pagination$.next({

      pageIndex,

      pageSize,

      revision: forceReload
        ? current.revision + 1
        : current.revision
    });
  }
}
