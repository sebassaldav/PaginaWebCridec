import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import {
  BehaviorSubject,
  switchMap,
} from 'rxjs';

import {
  InstitucionalService,
} from './services/institucional.service';

import type {
  MediaAsset,
} from '../shared/models/media-asset.model';

import {
  getContentfulImageUrl,
} from '../shared/utils/contentful-image.util';

import { MarkdownPipe } from '../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-institucional',
  imports: [AsyncPipe, MarkdownPipe],
  templateUrl: './institucional.html',
  styleUrl: './institucional.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Institucional {
  private readonly institucionalService =
    inject(InstitucionalService);

  private readonly reload$ =
    new BehaviorSubject<void>(undefined);

  private readonly reloadHistoria$ =
    new BehaviorSubject<void>(undefined);

  private readonly reloadPrincipios$ =
    new BehaviorSubject<void>(undefined);

  private readonly failedImageUrls =
    signal<ReadonlySet<string>>(new Set<string>());

  private readonly failedPrincipioImageUrls =
    signal<ReadonlySet<string>>(new Set<string>());

  readonly expandedId =
    signal<string | null | undefined>(undefined);

  readonly historiaState$ =
    this.reloadHistoria$.pipe(
      switchMap(() =>
        this.institucionalService.getHistoria(),
      ),
    );

  readonly misionVisionState$ =
    this.reload$.pipe(
      switchMap(() =>
        this.institucionalService.getMisionVision(),
      ),
    );

  readonly principiosState$ =
    this.reloadPrincipios$.pipe(
      switchMap(() =>
        this.institucionalService.getPrincipios(),
      ),
    );

  getLeftImages(
    imagenes: readonly MediaAsset[],
  ): readonly MediaAsset[] {
    const midpoint = Math.ceil(imagenes.length / 2);

    return imagenes.slice(0, midpoint);
  }

  getRightImages(
    imagenes: readonly MediaAsset[],
  ): readonly MediaAsset[] {
    const midpoint = Math.ceil(imagenes.length / 2);

    return imagenes.slice(midpoint);
  }

  getThumbnailUrl(imagen: MediaAsset): string {
    return getContentfulImageUrl(imagen, {
      width: Math.min(imagen.ancho ?? 480, 480),
      quality: 85,
      format: 'webp',
    });
  }

  getImageAlt(imagen: MediaAsset): string {
    return (
      imagen.descripcion.trim() ||
      imagen.titulo.trim() ||
      'Fotografía histórica del CRIDEC'
    );
  }

  hasImageError(url: string): boolean {
    return this.failedImageUrls().has(url);
  }

  onImageError(url: string): void {
    this.failedImageUrls.update((current) => {
      const updated = new Set(current);

      updated.add(url);

      return updated;
    });
  }

  retryHistoria(): void {
    this.failedImageUrls.set(new Set<string>());

    this.reloadHistoria$.next();
  }

  getPrincipioImageUrl(imagen: MediaAsset): string {
    return getContentfulImageUrl(imagen, {
      width: Math.min(imagen.ancho ?? 800, 800),
      quality: 85,
      format: 'webp',
    });
  }

  getPrincipioImageAlt(
    imagen: MediaAsset,
    nombre: string,
  ): string {
    return (
      imagen.descripcion.trim() ||
      imagen.titulo.trim() ||
      `Fotografía del principio ${nombre}`
    );
  }

  hasPrincipioImageError(url: string): boolean {
    return this.failedPrincipioImageUrls().has(url);
  }

  onPrincipioImageError(url: string): void {
    this.failedPrincipioImageUrls.update((current) => {
      const updated = new Set(current);

      updated.add(url);

      return updated;
    });
  }

  retryPrincipios(): void {
    this.failedPrincipioImageUrls.set(new Set<string>());

    this.reloadPrincipios$.next();
  }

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
        : id,
    );
  }

  retry(): void {
    this.expandedId.set(undefined);

    this.reload$.next();
  }
}