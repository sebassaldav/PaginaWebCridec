import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { AsyncPipe } from '@angular/common';

import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';

import { BehaviorSubject, distinctUntilChanged, filter, switchMap, tap } from 'rxjs';

import { FototecaService } from '../../services/fototeca.service';

import { Fotografia } from '../../models/fotografia.model';

import { getContentfulImageUrl } from '../../../shared/utils/contentful-image.util';

import { createSpanishPaginatorIntl } from '../../../shared/config/paginator-intl';

import { MarkdownPipe } from '../../../shared/pipes/markdown.pipe';

interface FototecaPagination {
  readonly pageIndex: number;

  readonly pageSize: number;

  readonly revision: number;
}

@Component({
  selector: 'app-fototeca',
  standalone: true,
  imports: [AsyncPipe, MatPaginatorModule, MarkdownPipe],
  providers: [
    {
      provide: MatPaginatorIntl,
      useFactory: createSpanishPaginatorIntl,
    },
  ],
  templateUrl: './fototeca.html',
  styleUrl: './fototeca.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Fototeca {
  private readonly service = inject(FototecaService);

  private readonly failedImageUrls = signal<ReadonlySet<string>>(new Set());

  private readonly pagination$ = new BehaviorSubject<FototecaPagination>({
    pageIndex: 0,
    pageSize: 9,
    revision: 0,
  });

  readonly pageSizeOptions = [3, 6, 9, 12];

  readonly pageIndex = signal(0);

  readonly pageSize = signal(9);

  readonly totalFotografias = signal(0);

  readonly fotografiasState$ = this.pagination$.pipe(
    distinctUntilChanged(
      (previous, current) =>
        previous.pageIndex === current.pageIndex &&
        previous.pageSize === current.pageSize &&
        previous.revision === current.revision,
    ),

    switchMap((pagination) =>
      this.service.getFotografias(pagination.pageIndex, pagination.pageSize).pipe(
        filter((state) => {
          if (state.status !== 'success') {
            return true;
          }

          const result = state.data;

          const lastPage = Math.max(0, Math.ceil(result.total / pagination.pageSize) - 1);

          if (result.items.length === 0 && result.total > 0 && pagination.pageIndex > lastPage) {
            this.updatePagination(lastPage, pagination.pageSize);

            return false;
          }

          return true;
        }),

        tap((state) => {
          if (state.status === 'success') {
            this.totalFotografias.set(state.data.total);
          } else if (state.status === 'empty') {
            this.totalFotografias.set(0);
          }
        }),
      ),
    ),
  );

  onPageChange(event: PageEvent): void {
    const pageIndex = event.pageSize !== this.pageSize() ? 0 : event.pageIndex;

    this.updatePagination(pageIndex, event.pageSize);
  }

  retry(): void {
    this.failedImageUrls.set(new Set());

    this.updatePagination(this.pageIndex(), this.pageSize(), true);
  }

  getImageUrl(fotografia: Fotografia): string | null {
    const imagen = fotografia.imagen;

    if (!imagen || !imagen.contentType.startsWith('image/')) {
      return null;
    }

    const url = getContentfulImageUrl(imagen, {
      width: Math.min(imagen.ancho ?? 800, 800),
      quality: 85,
      format: 'webp',
    });

    return this.failedImageUrls().has(url) ? null : url;
  }

  getImageAlt(fotografia: Fotografia): string {
    return (
      fotografia.imagen?.descripcion.trim() ||
      fotografia.imagen?.titulo.trim() ||
      fotografia.nombreActividad
    );
  }

  onImageError(url: string): void {
    this.failedImageUrls.update((previous) => {
      const updated = new Set(previous);

      updated.add(url);

      return updated;
    });
  }

  private updatePagination(pageIndex: number, pageSize: number, forceReload = false): void {
    const current = this.pagination$.value;

    this.pageIndex.set(pageIndex);

    this.pageSize.set(pageSize);

    this.pagination$.next({
      pageIndex,
      pageSize,
      revision: forceReload ? current.revision + 1 : current.revision,
    });
  }
}
