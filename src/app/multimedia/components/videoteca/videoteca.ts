import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';

import { AsyncPipe } from '@angular/common';

import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { BehaviorSubject, switchMap, tap } from 'rxjs';

import { VideotecaService } from '../../services/videoteca.service';

import { Video } from '../../models/video.model';

import { getYoutubeVideoUrls } from '../../utils/youtube-url.util';

import { MarkdownPipe } from '../../../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-videoteca',
  standalone: true,
  imports: [AsyncPipe, MarkdownPipe],
  templateUrl: './videoteca.html',
  styleUrl: './videoteca.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Videoteca {
  private readonly service = inject(VideotecaService);

  private readonly sanitizer = inject(DomSanitizer);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  private readonly selectedVideo = signal<Video | null>(null);

  private readonly autoplay = signal(false);

  private readonly failedThumbnails = signal<ReadonlySet<string>>(new Set());

  readonly videoSeleccionado = this.selectedVideo.asReadonly();

  readonly videosState$ = this.reload$.pipe(
    switchMap(() => this.service.getVideos()),

    tap((state) => {
      if (state.status === 'success') {
        this.autoplay.set(false);

        this.selectedVideo.set(state.data[0] ?? null);
      } else {
        this.selectedVideo.set(null);
      }
    }),
  );

  readonly playerUrl = computed<SafeResourceUrl | null>(() => {
    const video = this.selectedVideo();

    if (!video) {
      return null;
    }

    const urls = getYoutubeVideoUrls(video.urlOriginal);

    if (!urls) {
      return null;
    }

    const url = this.autoplay() ? `${urls.embedUrl}?autoplay=1` : urls.embedUrl;

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  seleccionarVideo(video: Video): void {
    if (this.selectedVideo()?.id === video.id) {
      return;
    }

    this.autoplay.set(true);

    this.selectedVideo.set(video);
  }

  getThumbnailUrl(video: Video): string | null {
    if (this.failedThumbnails().has(video.urlMiniatura)) {
      return null;
    }

    return video.urlMiniatura;
  }

  onThumbnailError(url: string): void {
    this.failedThumbnails.update((previous) => {
      const updated = new Set(previous);

      updated.add(url);

      return updated;
    });
  }

  retry(): void {
    this.failedThumbnails.set(new Set());

    this.autoplay.set(false);

    this.reload$.next();
  }
}
