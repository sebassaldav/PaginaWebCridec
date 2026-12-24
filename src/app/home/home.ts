import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';

import { RouterModule } from '@angular/router';

import {
  BehaviorSubject,
  switchMap
} from 'rxjs';

import {
  NoticiasService
} from '../noticias/services/noticias.service';

import {
  NoticiaDialogService
} from '../noticias/services/noticia-dialog.service';

import {
  NoticiaCard
} from '../noticias/components/noticia-card/noticia-card';

import {
  PresentacionHomeService
} from './services/presentacion-home.service';

import {
  MediaAsset
} from '../shared/models/media-asset.model';

import { MarkdownPipe } from '../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-home',

  imports: [
    RouterModule,
    AsyncPipe,
    NoticiaCard, 
    MarkdownPipe
  ],

  templateUrl: './home.html',

  styleUrl: './home.scss',

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Home {

  /* ========================================
     PRESENTACIÓN INSTITUCIONAL
     ======================================== */

  private readonly presentacionService =
    inject(PresentacionHomeService);

  private readonly reloadPresentacion$ =
    new BehaviorSubject<void>(undefined);

  private readonly failedBannerUrls =
    signal<ReadonlySet<string>>(new Set<string>());

  readonly presentacionState$ =
    this.reloadPresentacion$.pipe(
      switchMap(() =>
        this.presentacionService.getPresentacion()
      )
    );

  retryPresentacion(): void {

    this.failedBannerUrls.set(new Set<string>());

    this.reloadPresentacion$.next();
  }

  getBannerUrl(
    banner: MediaAsset | null
  ): string | null {

    if (
      !banner ||
      !banner.contentType.startsWith('image/') ||
      this.failedBannerUrls().has(banner.url)
    ) {
      return null;
    }

    return banner.url;
  }

  getBannerAlt(banner: MediaAsset): string {

    return banner.descripcion.trim() ||
      banner.titulo.trim() ||
      'Banner institucional del CRIDEC';
  }

  onBannerError(url: string): void {

    this.failedBannerUrls.update(
      current => new Set([...current, url])
    );
  }

  /* ========================================
     NOTICIAS
     ======================================== */

  private readonly noticiasService =
    inject(NoticiasService);

  private readonly noticiaDialogService =
    inject(NoticiaDialogService);

  private readonly reloadNews$ =
    new BehaviorSubject<void>(undefined);

  readonly isOpeningNews =
    this.noticiaDialogService.isOpening;

  readonly newsDialogError =
    this.noticiaDialogService.error;

  readonly noticiasState$ =
    this.reloadNews$.pipe(
      switchMap(() =>
        this.noticiasService.getLatestNews()
      )
    );

  retryNews(): void {

    this.reloadNews$.next();
  }

  abrirNoticia(noticiaId: string): void {

    void this.noticiaDialogService.open(noticiaId);
  }

  clearNewsDialogError(): void {

    this.noticiaDialogService.clearError();
  }
}