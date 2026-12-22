import { AsyncPipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import { BehaviorSubject, switchMap } from 'rxjs';

import { PronunciamientosService } from '../../services/pronunciamientos.service';

import type { PronunciamientoDialogData } from '../../models/pronunciamiento-dialog-data.model';

import type { MediaAsset } from '../../../shared/models/media-asset.model';

import { getContentfulImageUrl } from '../../../shared/utils/contentful-image.util';

@Component({
  selector: 'app-pronunciamiento-detalle',

  imports: [AsyncPipe, MatDialogModule],

  templateUrl: './pronunciamiento-detalle.html',

  styleUrl: './pronunciamiento-detalle.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PronunciamientoDetalle {
  private readonly pronunciamientosService = inject(PronunciamientosService);

  private readonly sanitizer = inject(DomSanitizer);

  private readonly data = inject<PronunciamientoDialogData>(MAT_DIALOG_DATA);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  private readonly failedImageUrl = signal<string | null>(null);

  readonly pronunciamientoState$ = this.reload$.pipe(
    switchMap(() =>
      this.pronunciamientosService.getPronunciamientoDetalle(this.data.pronunciamientoId),
    ),
  );

  getPosterUrl(imagen: MediaAsset | null): string | null {
    if (!this.isImage(imagen)) {
      return null;
    }

    const url = getContentfulImageUrl(imagen, {
      width: Math.min(imagen.ancho ?? 1600, 1600),
      quality: 95,
      format: 'webp',
    });

    return this.failedImageUrl() === url ? null : url;
  }

  isImage(imagen: MediaAsset | null): imagen is MediaAsset {
    return !!imagen?.contentType.startsWith('image/');
  }

  isPdf(imagen: MediaAsset | null): imagen is MediaAsset {
    return imagen?.contentType === 'application/pdf';
  }

  /**
   * Only embeds HTTPS assets delivered by Contentful's asset CDN.
   * Angular requires a SafeResourceUrl for iframe src values.
   */
  getPdfAssetUrl(imagen: MediaAsset | null): string | null {
    if (!this.isPdf(imagen)) {
      return null;
    }

    try {
      const url = new URL(imagen.url);
      const isContentfulCdn =
        url.hostname === 'ctfassets.net' || url.hostname.endsWith('.ctfassets.net');

      if (url.protocol !== 'https:' || !isContentfulCdn || url.username || url.password) {
        return null;
      }

      return url.href;
    } catch {
      return null;
    }
  }

  getTrustedPdfUrl(imagen: MediaAsset | null): SafeResourceUrl | null {
    const url = this.getPdfAssetUrl(imagen);

    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  }

  onImageError(url: string): void {
    this.failedImageUrl.set(url);
  }

  retry(): void {
    this.failedImageUrl.set(null);

    this.reload$.next();
  }
}
