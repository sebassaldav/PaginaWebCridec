import { AsyncPipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { BehaviorSubject, switchMap } from 'rxjs';

import { AfiliadosService } from './services/afiliados.service';

import { AfiliadoDialogService } from './services/afiliado-dialog.service';

import type { MediaAsset } from '../shared/models/media-asset.model';

import { getContentfulImageUrl } from '../shared/utils/contentful-image.util';

@Component({
  selector: 'app-afiliados',

  imports: [AsyncPipe],

  templateUrl: './afiliados.html',

  styleUrl: './afiliados.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Afiliados {
  private readonly afiliadosService = inject(AfiliadosService);

  private readonly dialogService = inject(AfiliadoDialogService);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  private readonly failedLogoUrls = signal<ReadonlySet<string>>(new Set<string>());

  readonly isOpeningDialog = this.dialogService.isOpening;

  readonly dialogError = this.dialogService.error;

  readonly afiliadosState$ = this.reload$.pipe(
    switchMap(() => this.afiliadosService.getAfiliados()),
  );

  abrirAfiliado(afiliadoId: string): void {
    void this.dialogService.open(afiliadoId);
  }

  retry(): void {
    this.failedLogoUrls.set(new Set<string>());

    this.reload$.next();
  }

  clearDialogError(): void {
    this.dialogService.clearError();
  }

  getLogoUrl(logo: MediaAsset | null): string | null {
    if (!logo?.contentType.startsWith('image/')) {
      return null;
    }

    const url = getContentfulImageUrl(logo, {
      width: 240,
      quality: 80,
      format: 'webp',
    });

    return this.failedLogoUrls().has(url) ? null : url;
  }

  onLogoError(url: string): void {
    this.failedLogoUrls.update((current) => {
      const updated = new Set(current);

      updated.add(url);

      return updated;
    });
  }
}
