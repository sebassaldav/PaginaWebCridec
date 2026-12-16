
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  provideRouter,
  Router
} from '@angular/router';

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
} from '../shared/models/request-state.model';

import type {
  NoticiaResumen
} from '../noticias/models/noticia.model';

import {
  NoticiasService
} from '../noticias/services/noticias.service';

import { Home } from './home';

const MOCK_NEWS: readonly NoticiaResumen[] = [
  {
    id: 'noticia-004',
    titular: 'Noticia 4',
    categoria: 'Gobierno Propio',
    resumen: 'Resumen de la noticia 4.',
    fechaPublicacion: '2026-12-16T11:00:00-05:00',
    imagenPrincipal: null
  },
  {
    id: 'noticia-003',
    titular: 'Noticia 3',
    categoria: 'Salud',
    resumen: 'Resumen de la noticia 3.',
    fechaPublicacion: '2026-12-16T10:00:00-05:00',
    imagenPrincipal: null
  },
  {
    id: 'noticia-002',
    titular: 'Noticia 2',
    categoria: 'Territorio',
    resumen: 'Resumen de la noticia 2.',
    fechaPublicacion: '2026-12-16T10:00:00-05:00',
    imagenPrincipal: null
  }
];

describe('Home', () => {

  let fixture: ComponentFixture<Home>;

  let component: Home;

  let router: Router;

  let state$: BehaviorSubject<
    RequestState<readonly NoticiaResumen[]>
  >;

  const noticiasMock = {
    getLatestNews: vi.fn()
  };

  function root(): HTMLElement {

    return fixture.nativeElement as HTMLElement;
  }

  function newsSection(): HTMLElement {

    return root().querySelector(
      '.news-section'
    )!;
  }

  function setState(
    state: RequestState<readonly NoticiaResumen[]>
  ): void {

    state$.next(state);

    fixture.detectChanges();
  }

  beforeEach(async () => {

    vi.resetAllMocks();

    state$ = new BehaviorSubject<
      RequestState<readonly NoticiaResumen[]>
    >({
      status: 'success',
      data: MOCK_NEWS
    });

    noticiasMock.getLatestNews.mockReturnValue(
      state$.asObservable()
    );

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        {
          provide: NoticiasService,
          useValue: noticiasMock
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(Home);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should request the latest news only once', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(
      noticiasMock.getLatestNews
    ).toHaveBeenCalledTimes(1);
  });

  it('should render three news cards', () => {

    expect(
      newsSection().querySelectorAll(
        'app-noticia-card'
      ).length
    ).toBe(3);
  });

  it('should preserve the news order', () => {

    const titles = Array.from(
      newsSection().querySelectorAll(
        'app-noticia-card h3'
      )
    ).map(element =>
      element.textContent?.trim()
    );

    expect(titles).toEqual([
      'Noticia 4',
      'Noticia 3',
      'Noticia 2'
    ]);
  });

  it('should display the loading state', () => {

    setState({
      status: 'loading'
    });

    expect(
      newsSection().textContent
    ).toContain('Cargando noticias');

    expect(
      newsSection().querySelector(
        '.spinner-border'
      )
    ).not.toBeNull();

    expect(
      newsSection().querySelectorAll(
        'app-noticia-card'
      ).length
    ).toBe(0);
  });

  it('should display the empty state', () => {

    setState({
      status: 'empty'
    });

    expect(
      newsSection().textContent
    ).toContain('No hay noticias publicadas');

    expect(
      newsSection().querySelectorAll(
        'app-noticia-card'
      ).length
    ).toBe(0);
  });

  it('should display the error state', () => {

    setState({
      status: 'error',
      message: 'Error al consultar las noticias.'
    });

    expect(
      newsSection().querySelector(
        '[role="alert"]'
      )?.textContent
    ).toContain(
      'Error al consultar las noticias.'
    );
  });

  it('should retry the news request', () => {

    setState({
      status: 'error',
      message: 'Error temporal.'
    });

    noticiasMock.getLatestNews.mockReturnValue(
      of({
        status: 'success',
        data: MOCK_NEWS
      })
    );

    newsSection().querySelector<HTMLButtonElement>(
      '.news-retry-button'
    )!.click();

    fixture.detectChanges();

    expect(
      noticiasMock.getLatestNews
    ).toHaveBeenCalledTimes(2);

    expect(
      newsSection().querySelectorAll(
        'app-noticia-card'
      ).length
    ).toBe(3);
  });

  it('should provide a link to all news', () => {

    const link = newsSection().querySelector(
      '.news-more a'
    );

    expect(
      link?.getAttribute('href')
    ).toBe('/noticias');
  });

  it('should navigate with the selected news identifier', () => {

    const navigateSpy = vi.spyOn(
      router,
      'navigate'
    ).mockResolvedValue(true);

    newsSection().querySelector<HTMLButtonElement>(
      '.news-link'
    )!.click();

    expect(navigateSpy).toHaveBeenCalledWith(
      ['/noticias'],
      {
        queryParams: {
          noticia: 'noticia-004'
        }
      }
    );
  });

  it('should preserve the institutional introduction', () => {

    expect(
      root().querySelector(
        '.about-section'
      )?.textContent
    ).toContain('¿QUIÉNES SOMOS?');
  });

  it('should preserve the information of interest section', () => {

    expect(
      root().querySelector(
        '.interest-section'
      )?.textContent
    ).toContain('INFORMACIÓN DE INTERÉS');
  });

  it('should not reload news during unrelated change detection', () => {

    setState({
      status: 'loading'
    });

    setState({
      status: 'success',
      data: MOCK_NEWS
    });

    fixture.detectChanges();

    expect(
      noticiasMock.getLatestNews
    ).toHaveBeenCalledTimes(1);
  });
});
