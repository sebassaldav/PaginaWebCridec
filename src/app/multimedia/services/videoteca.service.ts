import { Injectable, inject } from '@angular/core';

import type { Entry } from 'contentful';

import { Observable, map } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { getContentfulErrorMessage } from '../../core/contentful/contentful.errors';

import { RequestState } from '../../shared/models/request-state.model';

import { toRequestState } from '../../shared/operators/request-state.operator';

import { Video, VideoSkeleton } from '../models/video.model';

import { getYoutubeVideoUrls } from '../utils/youtube-url.util';

@Injectable({
  providedIn: 'root',
})
export class VideotecaService {
  private readonly contentful = inject(ContentfulService);

  private readonly videoLimit = 5;

  getVideos(): Observable<RequestState<readonly Video[]>> {
    return this.contentful
      .getEntries<VideoSkeleton>({
        content_type: 'videoteca',
        order: ['-sys.createdAt', 'sys.id'],
        include: 0,
        limit: this.videoLimit,
      })
      .pipe(
        map((response) =>
          response.items
            .map((entry) => this.mapVideo(entry))
            .filter((video): video is Video => video !== null),
        ),

        toRequestState({
          isEmpty: (videos) => videos.length === 0,
          errorMessage: getContentfulErrorMessage,
        }),
      );
  }

  private mapVideo(entry: Entry<VideoSkeleton, undefined>): Video | null {
    const urls = getYoutubeVideoUrls(entry.fields.urlVideo);

    if (!urls) {
      return null;
    }

    return {
      id: entry.sys.id,
      titulo: entry.fields.tituloVideo,
      descripcion: entry.fields.descripcionVideo?.trim() || null,
      youtubeId: urls.videoId,
      urlOriginal: urls.watchUrl,
      urlReproduccion: urls.embedUrl,
      urlMiniatura: urls.thumbnailUrl,
    };
  }
}
