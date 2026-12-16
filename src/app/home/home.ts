import { AsyncPipe } from '@angular/common';
import { NoticiaDialogService } from '../noticias/services/noticia-dialog.service';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { Router, RouterModule } from '@angular/router';

import { BehaviorSubject, switchMap } from 'rxjs';

import { NoticiasService } from '../noticias/services/noticias.service';

import { NoticiaCard } from '../noticias/components/noticia-card/noticia-card';

@Component({
  selector: 'app-home',
  imports: [RouterModule, AsyncPipe, NoticiaCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly noticiasService = inject(NoticiasService);

  private readonly router = inject(Router);

  private readonly reloadNews$ = new BehaviorSubject<void>(undefined);

  readonly noticiasState$ = this.reloadNews$.pipe(
    switchMap(() => this.noticiasService.getLatestNews()),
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

  private readonly noticiaDialogService = inject(NoticiaDialogService);

  readonly isOpeningNews = this.noticiaDialogService.isOpening;

  readonly newsDialogError = this.noticiaDialogService.error;
}
