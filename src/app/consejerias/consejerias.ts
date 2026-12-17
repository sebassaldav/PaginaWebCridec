import { AsyncPipe } from '@angular/common';

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';

import { BehaviorSubject, switchMap } from 'rxjs';

import { ConsejeriasService } from './services/consejerias.service';

import { Consejeria } from './models/consejeria.model';

import { MediaAsset } from '../shared/models/media-asset.model';

@Component({
  selector: 'app-consejerias',

  imports: [AsyncPipe, MatTooltipModule],

  templateUrl: './consejerias.html',

  styleUrl: './consejerias.scss',

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Consejerias {
  private readonly consejeriasService = inject(ConsejeriasService);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  private readonly failedImageUrls = signal<ReadonlySet<string>>(new Set<string>());

  private activeTooltip: MatTooltip | null = null;

  readonly consejeriasState$ = this.reload$.pipe(
    switchMap(() => this.consejeriasService.getConsejerias()),
  );

  getImageUrl(imagen: MediaAsset): string {
    return imagen.url;
  }

  getImageAlt(consejeria: Consejeria): string {
    return consejeria.nombre;
  }

  hasImageError(url: string): boolean {
    return this.failedImageUrls().has(url);
  }

  onImageError(url: string): void {
    this.failedImageUrls.update((current) => new Set([...current, url]));
  }

  toggleTooltip(tooltip: MatTooltip): void {
    if (this.activeTooltip && this.activeTooltip !== tooltip) {
      this.activeTooltip.hide(0);
    }

    tooltip.toggle();

    this.activeTooltip = tooltip;
  }

  closeTooltip(tooltip: MatTooltip): void {
    tooltip.hide(0);

    if (this.activeTooltip === tooltip) {
      this.activeTooltip = null;
    }
  }

  retryConsejerias(): void {
    this.activeTooltip?.hide(0);

    this.activeTooltip = null;

    this.failedImageUrls.set(new Set<string>());

    this.reload$.next();
  }
}
