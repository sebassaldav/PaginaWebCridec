import { AsyncPipe, DatePipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import { BehaviorSubject, switchMap } from 'rxjs';

import { NoticiasService } from '../../services/noticias.service';

import type { NoticiaDialogData } from '../../models/noticia-dialog-data.model';

import type { MediaAsset } from '../../../shared/models/media-asset.model';

import { getContentfulImageUrl } from '../../../shared/utils/contentful-image.util';

import { getNewsCategoryClass } from '../../../shared/utils/news-category.util';

import { MarkdownPipe } from '../../../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-noticia-detalle',

  imports: [AsyncPipe, DatePipe, MatDialogModule, MarkdownPipe],

  templateUrl: './noticia-detalle.html',

  styleUrl: './noticia-detalle.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoticiaDetalle {
  readonly getCategoryClass = getNewsCategoryClass;
  
  private readonly noticiasService = inject(NoticiasService);

  private readonly data = inject<NoticiaDialogData>(MAT_DIALOG_DATA);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly noticiaState$ = this.reload$.pipe(
    switchMap(() => this.noticiasService.getNewsDetail(this.data.noticiaId)),
  );

  retry(): void {
    this.reload$.next();
  }

  isImage(asset: MediaAsset | null): boolean {
    return asset?.contentType.startsWith('image/') ?? false;
  }

  getMainImageUrl(asset: MediaAsset): string {
    return getContentfulImageUrl(asset, {
      width: 1200,
      quality: 90,
      format: 'webp',
    });
  }

  getGalleryImageUrl(asset: MediaAsset): string {
    return getContentfulImageUrl(asset, {
      width: 640,
      quality: 80,
      format: 'webp',
    });
  }

  getGalleryImages(assets: readonly MediaAsset[]): readonly MediaAsset[] {
    return assets.filter((asset) => this.isImage(asset));
  }

  getAdditionalFiles(assets: readonly MediaAsset[]): readonly MediaAsset[] {
    return assets.filter((asset) => !this.isImage(asset));
  }
}
