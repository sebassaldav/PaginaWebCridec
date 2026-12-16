
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  BehaviorSubject,
  of,
  Subject
} from 'rxjs';

import type {
  RequestState
} from '../shared/models/request-state.model';

import type {
  PaginatedResult
} from '../shared/models/paginated-result.model';

import type {
  NoticiaResumen
} from './models/noticia.model';

import {
  NoticiasService
} from './services/noticias.service';

import { Noticias } from './noticias';

type NewsState =
  RequestState<PaginatedResult<NoticiaResumen>>;

const MOCK_NEWS: readonly NoticiaResumen[] =
  [4, 3, 2, 1].map(number => ({

    id: `noticia-${number}`,

    titular: `Noticia ${number}`,

    categoria: 'Institucional',

    resumen: `Resumen ${number}`,

    fechaPublicacion: '2026-12-16T10:00:00-05:00',

    imagenPrincipal: null
  }));

function createSuccessState(
  items = MOCK_NEWS,
  total = items.length,
  skip = 0,
  limit = 9
): NewsState {

  return {
    status: 'success',
    data: {
      items,
      total,
      skip,
      limit
    }
  };
}

describe('Noticias', () => {

  let fixture: ComponentFixture<Noticias>;

  let component: Noticias;

  let state$: BehaviorSubject<NewsState>;

  const noticiasMock = {
    getNewsPage: vi.fn()
  };

  function root(): HTMLElement {

    return fixture.nativeElement as HTMLElement;
  }

  function setState(state: NewsState): void {

    state$.next(state);

    fixture.detectChanges();
  }

  beforeEach(async () => {

    vi.resetAllMocks();

    state$ = new BehaviorSubject<NewsState>(
      createSuccessState()
    );

    noticiasMock.getNewsPage.mockReturnValue(
      state$.asObservable()
    );

    await TestBed.configureTestingModule({

      imports: [Noticias],

      providers: [
        {
          provide: NoticiasService,
          useValue: noticiasMock
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(Noticias);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should request the first page with nine news entries', () => {

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenCalledTimes(1);

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenCalledWith(0, 9);
  });

  it('should render the shared news cards', () => {

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(4);
  });

  it('should preserve the news order', () => {

    const titles = Array.from(
      root().querySelectorAll(
        'app-noticia-card h3'
      )
    ).map(element =>
      element.textContent?.trim()
    );

    expect(titles).toEqual([
      'Noticia 4',
      'Noticia 3',
      'Noticia 2',
      'Noticia 1'
    ]);
  });

  it('should display the paginator', () => {

    expect(
      root().querySelector('mat-paginator')
    ).not.toBeNull();
  });

  it('should preserve the total news count', () => {

    expect(
      component.totalNoticias()
    ).toBe(4);
  });

  it('should display the loading state', () => {

    setState({
      status: 'loading'
    });

    expect(root().textContent)
      .toContain('Cargando noticias');

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(0);
  });

  it('should display the empty state', () => {

    setState({
      status: 'empty'
    });

    expect(root().textContent)
      .toContain('No hay noticias publicadas');

    expect(
      component.totalNoticias()
    ).toBe(0);

    expect(
      root().querySelector('mat-paginator')
    ).toBeNull();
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

  it('should request a different page', () => {

    component.onPageChange({
      pageIndex: 1,
      pageSize: 9,
      length: 25,
      previousPageIndex: 0
    });

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenLastCalledWith(1, 9);

    expect(
      component.pageIndex()
    ).toBe(1);
  });

  it('should reset the page index when page size changes', () => {

    component.onPageChange({
      pageIndex: 1,
      pageSize: 3,
      length: 4,
      previousPageIndex: 0
    });

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenLastCalledWith(0, 3);

    expect(
      component.pageIndex()
    ).toBe(0);

    expect(
      component.pageSize()
    ).toBe(3);
  });

  it('should not repeat identical pagination requests', () => {

    component.onPageChange({
      pageIndex: 0,
      pageSize: 9,
      length: 4
    });

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenCalledTimes(1);
  });

  it('should retry the same page after an error', () => {

    setState({
      status: 'error',
      message: 'Error temporal.'
    });

    noticiasMock.getNewsPage.mockReturnValue(
      of(createSuccessState())
    );

    root().querySelector<HTMLButtonElement>(
      '.news-retry-button'
    )!.click();

    fixture.detectChanges();

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenCalledTimes(2);

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenLastCalledWith(0, 9);

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(4);
  });

  it('should render the selected page results', () => {

    noticiasMock.getNewsPage.mockReturnValue(
      of(
        createSuccessState(
          [MOCK_NEWS[3]],
          4,
          3,
          3
        )
      )
    );

    component.onPageChange({
      pageIndex: 0,
      pageSize: 3,
      length: 4
    });

    component.onPageChange({
      pageIndex: 1,
      pageSize: 3,
      length: 4
    });

    fixture.detectChanges();

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(1);

    expect(
      root().querySelector('app-noticia-card h3')
        ?.textContent
    ).toContain('Noticia 1');
  });

  it('should ignore obsolete page responses', () => {

    const firstPage$ =
      new Subject<NewsState>();

    const secondPage$ =
      new Subject<NewsState>();

    noticiasMock.getNewsPage
      .mockReturnValueOnce(firstPage$)
      .mockReturnValueOnce(secondPage$);

    component.onPageChange({
      pageIndex: 0,
      pageSize: 3,
      length: 4
    });

    component.onPageChange({
      pageIndex: 1,
      pageSize: 3,
      length: 4
    });

    secondPage$.next(
      createSuccessState(
        [MOCK_NEWS[3]],
        4,
        3,
        3
      )
    );

    firstPage$.next(
      createSuccessState(
        MOCK_NEWS.slice(0, 3),
        4,
        0,
        3
      )
    );

    fixture.detectChanges();

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(1);

    expect(
      root().querySelector('app-noticia-card h3')
        ?.textContent
    ).toContain('Noticia 1');
  });

  it('should recover when the selected page no longer exists', () => {

    noticiasMock.getNewsPage
      .mockReturnValueOnce(
        of(createSuccessState([], 4, 18, 9))
      )
      .mockReturnValueOnce(
        of(createSuccessState())
      );

    component.onPageChange({
      pageIndex: 2,
      pageSize: 9,
      length: 25
    });

    fixture.detectChanges();

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenLastCalledWith(0, 9);

    expect(
      component.pageIndex()
    ).toBe(0);

    expect(
      root().querySelectorAll('app-noticia-card')
        .length
    ).toBe(4);
  });

  it('should receive the selected news identifier', () => {

    root().querySelector<HTMLButtonElement>(
      '.news-link'
    )!.click();

    expect(
      component.noticiaSeleccionada()
    ).toBe('noticia-4');
  });

  it('should not reload during unrelated change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(
      noticiasMock.getNewsPage
    ).toHaveBeenCalledTimes(1);
  });
});
