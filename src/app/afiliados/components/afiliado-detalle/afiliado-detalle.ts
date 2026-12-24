import { AsyncPipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import { BehaviorSubject, switchMap } from 'rxjs';

import { AfiliadosService } from '../../services/afiliados.service';

import type { AfiliadoDialogData } from '../../models/afiliado-dialog-data.model';

import type { MediaAsset } from '../../../shared/models/media-asset.model';

import { getContentfulImageUrl } from '../../../shared/utils/contentful-image.util';

import { MarkdownPipe } from '../../../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-afiliado-detalle',

  imports: [AsyncPipe, MatDialogModule, MarkdownPipe],

  templateUrl: './afiliado-detalle.html',

  styleUrl: './afiliado-detalle.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AfiliadoDetalle {
  private readonly afiliadosService = inject(AfiliadosService);

  private readonly data = inject<AfiliadoDialogData>(MAT_DIALOG_DATA);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  private readonly failedLogoUrl = signal<string | null>(null);

  readonly afiliadoState$ = this.reload$.pipe(
    switchMap(() => this.afiliadosService.getAfiliadoDetalle(this.data.afiliadoId)),
  );

  getLogoUrl(logo: MediaAsset | null): string | null {
    if (!logo?.contentType.startsWith('image/')) {
      return null;
    }

    const url = getContentfulImageUrl(logo, {
      width: 480,
      quality: 90,
      format: 'webp',
    });

    return this.failedLogoUrl() === url ? null : url;
  }

  onLogoError(url: string): void {
    this.failedLogoUrl.set(url);
  }

  retry(): void {
    this.failedLogoUrl.set(null);

    this.reload$.next();
  }
}
