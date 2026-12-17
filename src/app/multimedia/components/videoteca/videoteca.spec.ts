import { ComponentFixture, TestBed } from '@angular/core/testing';

import { describe, beforeEach, expect, it, vi } from 'vitest';

import { BehaviorSubject } from 'rxjs';

import { Videoteca } from './videoteca';

import { VideotecaService } from '../../services/videoteca.service';

import { Video } from '../../models/video.model';

import { RequestState } from '../../../shared/models/request-state.model';

describe('Videoteca', () => {
  let fixture: ComponentFixture<Videoteca>;

  let component: Videoteca;

  let state$: BehaviorSubject<RequestState<readonly Video[]>>;

  const getVideos = vi.fn();

  function createVideo(
    id: string,
    youtubeId: string,
    descripcion: string | null = 'Descripción',
  ): Video {
    return {
      id,
      titulo: `Video ${id}`,
      descripcion,
      youtubeId,
      urlOriginal: `https://www.youtube.com/watch?v=${youtubeId}`,
      urlReproduccion: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
      urlMiniatura: `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`,
    };
  }

  const videos = [
    createVideo('1', '-V_aWyCJDnI'),
    createVideo('2', 'abcdefghijk', null),
    createVideo('3', 'ABCDEFGHIJK'),
  ];

  function query<T extends HTMLElement>(selector: string): T | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function queryAll<T extends HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  beforeEach(async () => {
    state$ = new BehaviorSubject<RequestState<readonly Video[]>>({
      status: 'success',
      data: videos,
    });

    getVideos.mockReset();

    getVideos.mockReturnValue(state$.asObservable());

    await TestBed.configureTestingModule({
      imports: [Videoteca],
    })
      .overrideProvider(VideotecaService, {
        useValue: { getVideos },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Videoteca);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request videos once', () => {
    expect(getVideos).toHaveBeenCalledTimes(1);
  });

  it('should select the first video initially', () => {
    expect(component.videoSeleccionado()).toEqual(videos[0]);
  });

  it('should render one iframe', () => {
    expect(queryAll('iframe')).toHaveLength(1);
  });

  it('should use the privacy-enhanced YouTube URL', () => {
    expect(query('iframe')?.getAttribute('src')).toBe(videos[0].urlReproduccion);
  });

  it('should not autoplay initially', () => {
    expect(query('iframe')?.getAttribute('src')).not.toContain('autoplay=1');
  });

  it('should render video thumbnails', () => {
    expect(queryAll('.video-option')).toHaveLength(3);
  });

  it('should change the main video on click', () => {
    queryAll<HTMLButtonElement>('.video-option')[1].click();

    fixture.detectChanges();

    expect(component.videoSeleccionado()).toEqual(videos[1]);

    expect(query('iframe')?.getAttribute('src')).toBe(`${videos[1].urlReproduccion}?autoplay=1`);
  });

  it('should keep only one iframe after selection', () => {
    component.seleccionarVideo(videos[1]);

    fixture.detectChanges();

    expect(queryAll('iframe')).toHaveLength(1);
  });

  it('should update the selected video title', () => {
    component.seleccionarVideo(videos[1]);

    fixture.detectChanges();

    expect(query('.video-information h3')?.textContent).toContain(videos[1].titulo);
  });

  it('should omit a missing description', () => {
    component.seleccionarVideo(videos[1]);

    fixture.detectChanges();

    expect(query('.video-information p')).toBeNull();
  });

  it('should display the available description', () => {
    expect(query('.video-information p')?.textContent).toContain('Descripción');
  });

  it('should mark the selected thumbnail', () => {
    const options = queryAll('.video-option');

    expect(options[0].classList.contains('selected')).toBe(true);

    expect(options[0].getAttribute('aria-pressed')).toBe('true');

    expect(options[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('should not request Contentful when changing videos', () => {
    component.seleccionarVideo(videos[1]);

    fixture.detectChanges();

    expect(getVideos).toHaveBeenCalledTimes(1);
  });

  it('should not recreate the URL for the same selection', () => {
    const previousUrl = component.playerUrl();

    component.seleccionarVideo(videos[0]);

    expect(component.playerUrl()).toBe(previousUrl);
  });

  it('should preserve the iframe URL across change detection', () => {
    const previousUrl = component.playerUrl();

    fixture.detectChanges();

    expect(component.playerUrl()).toBe(previousUrl);
  });

  it('should show the loading state', () => {
    state$.next({ status: 'loading' });

    fixture.detectChanges();

    expect(query('[role="status"]')?.textContent).toContain('Cargando videos');

    expect(query('iframe')).toBeNull();
  });

  it('should show the empty state', () => {
    state$.next({ status: 'empty' });

    fixture.detectChanges();

    expect(query('[role="status"]')?.textContent).toContain('No hay videos');

    expect(query('iframe')).toBeNull();
  });

  it('should show an error message', () => {
    state$.next({
      status: 'error',
      message: 'Error de prueba',
    });

    fixture.detectChanges();

    expect(query('[role="alert"]')?.textContent).toContain('Error de prueba');
  });

  it('should retry the request', () => {
    state$.next({
      status: 'error',
      message: 'Error de prueba',
    });

    fixture.detectChanges();

    query<HTMLButtonElement>('.retry-button')?.click();

    expect(getVideos).toHaveBeenCalledTimes(2);
  });

  it('should handle thumbnail loading errors', () => {
    const image = query<HTMLImageElement>('.video-thumbnail img');

    image?.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(query('.thumbnail-placeholder')).not.toBeNull();
  });

  it('should provide a link to YouTube', () => {
    const link = query<HTMLAnchorElement>('.youtube-link');

    expect(link?.getAttribute('href')).toBe(videos[0].urlOriginal);

    expect(link?.getAttribute('target')).toBe('_blank');
  });

  it('should reject an unsafe player URL', () => {
    component.seleccionarVideo({
      ...videos[1],
      urlOriginal: 'https://example.com/video',
    });

    fixture.detectChanges();

    expect(component.playerUrl()).toBeNull();

    expect(query('iframe')).toBeNull();
  });
});
