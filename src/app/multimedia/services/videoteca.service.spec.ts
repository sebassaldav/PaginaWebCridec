import { TestBed } from '@angular/core/testing';

import { describe, beforeEach, expect, it, vi } from 'vitest';

import { of, throwError, lastValueFrom } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { VideotecaService } from './videoteca.service';

describe('VideotecaService', () => {
  let service: VideotecaService;

  const getEntries = vi.fn();

  const videoId = '-V_aWyCJDnI';

  function createEntry(overrides: Record<string, unknown> = {}, id = 'video-1') {
    return {
      sys: {
        id,
      },
      fields: {
        tituloVideo: 'Video institucional',
        urlVideo: `https://youtu.be/${videoId}`,
        descripcionVideo: 'Descripción del video',
        ...overrides,
      },
    };
  }

  function createResponse(items: unknown[] = [createEntry()]) {
    return {
      items,
      total: items.length,
      skip: 0,
      limit: 5,
    };
  }

  beforeEach(() => {
    getEntries.mockReset();

    getEntries.mockReturnValue(of(createResponse()));

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: {
        getEntries,
      },
    });

    service = TestBed.inject(VideotecaService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should query the videoteca content type', async () => {
    await lastValueFrom(service.getVideos());

    expect(getEntries).toHaveBeenCalledTimes(1);

    expect(getEntries).toHaveBeenCalledWith({
      content_type: 'videoteca',
      order: ['-sys.createdAt', 'sys.id'],
      include: 0,
      limit: 5,
    });
  });

  it('should emit loading before success', async () => {
    const statuses: string[] = [];

    await lastValueFrom(service.getVideos().pipe());

    service.getVideos().subscribe((state) => {
      statuses.push(state.status);
    });

    expect(statuses).toEqual(['loading', 'success']);
  });

  it('should map a valid YouTube video', async () => {
    const state = await lastValueFrom(service.getVideos());

    expect(state).toEqual({
      status: 'success',
      data: [
        {
          id: 'video-1',
          titulo: 'Video institucional',
          descripcion: 'Descripción del video',
          youtubeId: videoId,
          urlOriginal: `https://www.youtube.com/watch?v=${videoId}`,
          urlReproduccion: `https://www.youtube-nocookie.com/embed/${videoId}`,
          urlMiniatura: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        },
      ],
    });
  });

  it('should support a missing description', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            descripcionVideo: undefined,
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getVideos());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0].descripcion).toBeNull();
    }
  });

  it('should normalize a blank description', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            descripcionVideo: '   ',
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getVideos());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0].descripcion).toBeNull();
    }
  });

  it('should trim the description', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            descripcionVideo: '  Descripción  ',
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getVideos());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0].descripcion).toBe('Descripción');
    }
  });

  it('should discard invalid video URLs', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry(),
          createEntry(
            {
              urlVideo: 'https://facebook.com/video/123',
            },
            'invalid-video',
          ),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getVideos());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data).toHaveLength(1);

      expect(state.data[0].id).toBe('video-1');
    }
  });

  it('should return empty when all URLs are invalid', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            urlVideo: 'https://example.com/video',
          }),
        ]),
      ),
    );

    expect(await lastValueFrom(service.getVideos())).toEqual({
      status: 'empty',
    });
  });

  it('should return empty when no videos exist', async () => {
    getEntries.mockReturnValue(of(createResponse([])));

    expect(await lastValueFrom(service.getVideos())).toEqual({
      status: 'empty',
    });
  });

  it('should preserve the order returned by Contentful', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({}, 'video-3'),
          createEntry({}, 'video-2'),
          createEntry({}, 'video-1'),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getVideos());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.map((video) => video.id)).toEqual(['video-3', 'video-2', 'video-1']);
    }
  });

  it('should handle unauthorized requests', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 401,
      })),
    );

    expect(await lastValueFrom(service.getVideos())).toEqual({
      status: 'error',
      message: 'El servicio de contenidos no está disponible.',
    });
  });

  it('should handle server errors', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 500,
      })),
    );

    expect(await lastValueFrom(service.getVideos())).toEqual({
      status: 'error',
      message: 'El servicio de contenidos presenta problemas temporales.',
    });
  });

  it('should handle unexpected errors', async () => {
    getEntries.mockReturnValue(throwError(() => new Error('Network error')));

    expect(await lastValueFrom(service.getVideos())).toEqual({
      status: 'error',
      message: 'No fue posible cargar la información. Inténtalo nuevamente.',
    });
  });
});
