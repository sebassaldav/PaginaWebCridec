
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  registerLocaleData
} from '@angular/common';

import localeEsCo from '@angular/common/locales/es-CO';

import {
  MAT_DIALOG_DATA,
  MatDialogRef
} from '@angular/material/dialog';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  BehaviorSubject,
  of
} from 'rxjs';

import type {
  RequestState
} from '../../../shared/models/request-state.model';

import type {
  MediaAsset
} from '../../../shared/models/media-asset.model';

import type {
  NoticiaDetalle as NoticiaDetalleModel
} from '../../models/noticia.model';

import {
  NoticiasService
} from '../../services/noticias.service';

import {
  NoticiaDetalle
} from './noticia-detalle';

registerLocaleData(localeEsCo);

const MOCK_IMAGE: MediaAsset = {

  id: 'imagen-001',

  url: 'https://images.ctfassets.net/test/imagen.jpg',

  titulo: 'Imagen principal',

  descripcion: 'Fotografía institucional',

  contentType: 'image/jpeg',

  ancho: 1920,

  alto: 1080
};

const MOCK_GALLERY_IMAGE: MediaAsset = {

  ...MOCK_IMAGE,

  id: 'imagen-002',

  titulo: 'Fotografía adicional',

  url: 'https://images.ctfassets.net/test/galeria.jpg'
};

const MOCK_DOCUMENT: MediaAsset = {

  id: 'documento-001',

  url: 'https://assets.ctfassets.net/test/documento.pdf',

  titulo: 'Comunicado oficial',

  descripcion: '',

  contentType: 'application/pdf'
};

const MOCK_NEWS: NoticiaDetalleModel = {

  id: 'noticia-001',

  titular: 'Noticia institucional',

  categoria: 'Institucional',

  resumen: 'Resumen de la noticia.',

  fechaPublicacion: '2026-12-16T10:00:00-05:00',

  imagenPrincipal: MOCK_IMAGE,

  contenido: 'Primer párrafo.\n\nSegundo párrafo.',

  multimedia: [
    MOCK_GALLERY_IMAGE,
    MOCK_DOCUMENT
  ]
};

type DetailState =
  RequestState<NoticiaDetalleModel>;

describe('NoticiaDetalle', () => {

  let fixture: ComponentFixture<NoticiaDetalle>;

  let component: NoticiaDetalle;

  let state$: BehaviorSubject<DetailState>;

  const noticiasMock = {
    getNewsDetail: vi.fn()
  };

  const dialogRefMock = {
    close: vi.fn()
  };

  function root(): HTMLElement {

    return fixture.nativeElement as HTMLElement;
  }

  function setState(state: DetailState): void {

    state$.next(state);

    fixture.detectChanges();
  }

  beforeEach(async () => {

    vi.resetAllMocks();

    state$ = new BehaviorSubject<DetailState>({
      status: 'success',
      data: MOCK_NEWS
    });

    noticiasMock.getNewsDetail.mockReturnValue(
      state$.asObservable()
    );

    await TestBed.configureTestingModule({

      imports: [NoticiaDetalle],

      providers: [
        {
          provide: NoticiasService,
          useValue: noticiasMock
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            noticiaId: 'noticia-001'
          }
        },
        {
          provide: MatDialogRef,
          useValue: dialogRefMock
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(
      NoticiaDetalle
    );

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should request the selected news identifier', () => {

    expect(
      noticiasMock.getNewsDetail
    ).toHaveBeenCalledWith('noticia-001');

    expect(
      noticiasMock.getNewsDetail
    ).toHaveBeenCalledTimes(1);
  });

  it('should render the news title', () => {

    expect(
      root().querySelector('.news-title')
        ?.textContent
    ).toContain('Noticia institucional');
  });

  it('should render the news category', () => {

    expect(
      root().querySelector('.news-category')
        ?.textContent
    ).toContain('Institucional');
  });

  it('should format the publication date in Spanish', () => {

    expect(
      root().querySelector('time')
        ?.textContent?.trim()
    ).toBe('16 de diciembre de 2026');
  });

  it('should render the news summary', () => {

    expect(
      root().querySelector('.news-summary')
        ?.textContent
    ).toContain('Resumen de la noticia.');
  });

  it('should preserve content line breaks', () => {

    expect(
      root().querySelector('.news-content')
        ?.textContent
    ).toContain(
      'Primer párrafo.\n\nSegundo párrafo.'
    );
  });

  it('should render content as plain text', () => {

    setState({
      status: 'success',
      data: {
        ...MOCK_NEWS,
        contenido: '<strong>Texto de prueba</strong>'
      }
    });

    const content =
      root().querySelector('.news-content');

    expect(content?.textContent)
      .toContain('<strong>Texto de prueba</strong>');

    expect(
      content?.querySelector('strong')
    ).toBeNull();
  });

  it('should optimize the main image', () => {

    const image =
      root().querySelector<HTMLImageElement>(
        '.news-main-image img'
      )!;

    const url = new URL(image.src);

    expect(url.searchParams.get('w'))
      .toBe('1200');

    expect(url.searchParams.get('q'))
      .toBe('90');

    expect(url.searchParams.get('fm'))
      .toBe('webp');
  });

  it('should use the image description as alt text', () => {

    expect(
      root().querySelector('.news-main-image img')
        ?.getAttribute('alt')
    ).toBe('Fotografía institucional');
  });

  it('should handle a missing main image', () => {

    setState({
      status: 'success',
      data: {
        ...MOCK_NEWS,
        imagenPrincipal: null
      }
    });

    expect(
      root().querySelector('.news-main-image')
    ).toBeNull();

    expect(
      root().querySelector('.news-content')
    ).not.toBeNull();
  });

  it('should not render a document as the main image', () => {

    setState({
      status: 'success',
      data: {
        ...MOCK_NEWS,
        imagenPrincipal: MOCK_DOCUMENT
      }
    });

    expect(
      root().querySelector('.news-main-image')
    ).toBeNull();
  });

  it('should render only images in the gallery', () => {

    expect(
      root().querySelectorAll('.gallery-image img')
        .length
    ).toBe(1);
  });

  it('should optimize gallery images', () => {

    const image =
      root().querySelector<HTMLImageElement>(
        '.gallery-image img'
      )!;

    const url = new URL(image.src);

    expect(url.searchParams.get('w'))
      .toBe('640');

    expect(url.searchParams.get('q'))
      .toBe('80');

    expect(url.searchParams.get('fm'))
      .toBe('webp');
  });

  it('should link to the original gallery image', () => {

    const link =
      root().querySelector<HTMLAnchorElement>(
        '.gallery-image'
      )!;

    expect(link.href)
      .toBe(MOCK_GALLERY_IMAGE.url);

    expect(link.target)
      .toBe('_blank');

    expect(link.rel)
      .toContain('noopener');
  });

  it('should render additional documents separately', () => {

    const link =
      root().querySelector<HTMLAnchorElement>(
        '.news-file'
      )!;

    expect(link.href)
      .toBe(MOCK_DOCUMENT.url);

    expect(link.textContent)
      .toContain('Comunicado oficial');
  });

  it('should hide multimedia sections when empty', () => {

    setState({
      status: 'success',
      data: {
        ...MOCK_NEWS,
        multimedia: []
      }
    });

    expect(
      root().querySelector('.news-gallery')
    ).toBeNull();

    expect(
      root().querySelector('.news-files')
    ).toBeNull();
  });

  it('should display the loading state', () => {

    setState({
      status: 'loading'
    });

    expect(root().textContent)
      .toContain('Cargando noticia');

    expect(
      root().querySelector('.noticia-detalle')
    ).toBeNull();
  });

  it('should display the empty state', () => {

    setState({
      status: 'empty'
    });

    expect(root().textContent)
      .toContain('La noticia no está disponible');
  });

  it('should display the error state', () => {

    setState({
      status: 'error',
      message: 'Error temporal.'
    });

    expect(
      root().querySelector('[role="alert"]')
        ?.textContent
    ).toContain('Error temporal.');
  });

  it('should retry the selected news request', () => {

    setState({
      status: 'error',
      message: 'Error temporal.'
    });

    noticiasMock.getNewsDetail.mockReturnValue(
      of({
        status: 'success',
        data: MOCK_NEWS
      })
    );

    root().querySelector<HTMLButtonElement>(
      '.news-retry-button'
    )!.click();

    fixture.detectChanges();

    expect(
      noticiasMock.getNewsDetail
    ).toHaveBeenCalledTimes(2);

    expect(
      noticiasMock.getNewsDetail
    ).toHaveBeenLastCalledWith('noticia-001');

    expect(
      root().querySelector('.news-title')
    ).not.toBeNull();
  });

  it('should provide two dialog close controls', () => {

    expect(
      root().querySelector('.dialog-close')
    ).not.toBeNull();

    expect(
      root().querySelector('.dialog-close-button')
    ).not.toBeNull();
  });

  it('should not reload during change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(
      noticiasMock.getNewsDetail
    ).toHaveBeenCalledTimes(1);
  });
});
