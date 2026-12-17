
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  describe,
  beforeEach,
  expect,
  it,
  vi
} from 'vitest';

import { BehaviorSubject } from 'rxjs';

import { Multimedia } from './multimedia';

import {
  VideotecaService
} from './services/videoteca.service';

import {
  FototecaService
} from './services/fototeca.service';

import { Video } from './models/video.model';

import { Fotografia } from './models/fotografia.model';

import {
  RequestState
} from '../shared/models/request-state.model';

import {
  PaginatedResult
} from '../shared/models/paginated-result.model';

describe('Multimedia', () => {

  let fixture: ComponentFixture<Multimedia>;

  let component: Multimedia;

  let videosState$: BehaviorSubject<
    RequestState<readonly Video[]>
  >;

  let fotosState$: BehaviorSubject<
    RequestState<PaginatedResult<Fotografia>>
  >;

  const getVideos = vi.fn();

  const getFotografias = vi.fn();

  const video: Video = {
    id: 'video-1',
    titulo: 'Video institucional',
    descripcion: null,
    youtubeId: '-V_aWyCJDnI',
    urlOriginal:
      'https://www.youtube.com/watch?v=-V_aWyCJDnI',
    urlReproduccion:
      'https://www.youtube-nocookie.com/embed/-V_aWyCJDnI',
    urlMiniatura:
      'https://i.ytimg.com/vi/-V_aWyCJDnI/mqdefault.jpg'
  };

  const fotografia: Fotografia = {
    id: 'photo-1',
    nombreActividad: 'Encuentro comunitario',
    descripcion: 'Registro fotográfico',
    autor: null,
    imagen: null
  };

  function query(selector: string): HTMLElement | null {

    return fixture.nativeElement.querySelector(selector);

  }

  beforeEach(async () => {

    videosState$ = new BehaviorSubject<
      RequestState<readonly Video[]>
    >({
      status: 'success',
      data: [video]
    });

    fotosState$ = new BehaviorSubject<
      RequestState<PaginatedResult<Fotografia>>
    >({
      status: 'success',
      data: {
        items: [fotografia],
        total: 1,
        skip: 0,
        limit: 9
      }
    });

    getVideos.mockReset();

    getFotografias.mockReset();

    getVideos.mockReturnValue(
      videosState$.asObservable()
    );

    getFotografias.mockReturnValue(
      fotosState$.asObservable()
    );

    await TestBed.configureTestingModule({
      imports: [Multimedia]
    })
    .overrideProvider(VideotecaService, {
      useValue: { getVideos }
    })
    .overrideProvider(FototecaService, {
      useValue: { getFotografias }
    })
    .compileComponents();

    fixture = TestBed.createComponent(Multimedia);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create', () => {

    expect(component).toBeTruthy();

  });

  it('should render Videoteca', () => {

    expect(query('app-videoteca'))
      .not.toBeNull();

  });

  it('should render Fototeca', () => {

    expect(query('app-fototeca'))
      .not.toBeNull();

  });

  it('should request videos once', () => {

    expect(getVideos)
      .toHaveBeenCalledTimes(1);

  });

  it('should request photographs once', () => {

    expect(getFotografias)
      .toHaveBeenCalledTimes(1);

    expect(getFotografias)
      .toHaveBeenCalledWith(0, 9);

  });

  it('should render both content sections', () => {

    expect(query('app-videoteca iframe'))
      .not.toBeNull();

    expect(query('app-fototeca .photo-card'))
      .not.toBeNull();

  });

  it('should keep Fototeca available when Videoteca fails', () => {

    videosState$.next({
      status: 'error',
      message: 'Error de videos'
    });

    fixture.detectChanges();

    expect(query('app-videoteca [role="alert"]'))
      .not.toBeNull();

    expect(query('app-fototeca .photo-card'))
      .not.toBeNull();

  });

  it('should keep Videoteca available when Fototeca fails', () => {

    fotosState$.next({
      status: 'error',
      message: 'Error de fotografías'
    });

    fixture.detectChanges();

    expect(query('app-fototeca [role="alert"]'))
      .not.toBeNull();

    expect(query('app-videoteca iframe'))
      .not.toBeNull();

  });

  it('should handle independent empty states', () => {

    videosState$.next({ status: 'empty' });

    fotosState$.next({ status: 'empty' });

    fixture.detectChanges();

    expect(query('app-videoteca [role="status"]'))
      .not.toBeNull();

    expect(query('app-fototeca [role="status"]'))
      .not.toBeNull();

  });

  it('should not repeat requests during change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getVideos)
      .toHaveBeenCalledTimes(1);

    expect(getFotografias)
      .toHaveBeenCalledTimes(1);

  });

});
