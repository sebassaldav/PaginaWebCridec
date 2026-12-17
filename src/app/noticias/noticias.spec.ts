import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatPaginator, PageEvent } from '@angular/material/paginator';

import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { BehaviorSubject, Subject, of } from 'rxjs';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Noticias } from './noticias';

import { NoticiasService } from './services/noticias.service';

import { NoticiaDialogService } from './services/noticia-dialog.service';

import { NoticiaCard } from './components/noticia-card/noticia-card';

import type { NoticiaResumen } from './models/noticia.model';

import type { RequestState } from '../shared/models/request-state.model';

import type { PaginatedResult } from '../shared/models/paginated-result.model';

type NewsPage = PaginatedResult<NoticiaResumen>;

type NewsPageState = RequestState<NewsPage>;

const MOCK_NEWS: readonly NoticiaResumen[] = [
  {
    id: 'noticia-4',
    titular: 'Noticia 4',
    categoria: 'Institucional',
    resumen: 'Resumen 4',
    fechaPublicacion: '2026-12-16T11:00:00-05:00',
    imagenPrincipal: null,
  },
  {
    id: 'noticia-3',
    titular: 'Noticia 3',
    categoria: 'Institucional',
    resumen: 'Resumen 3',
    fechaPublicacion: '2026-12-16T10:00:00-05:00',
    imagenPrincipal: null,
  },
  {
    id: 'noticia-2',
    titular: 'Noticia 2',
    categoria: 'Institucional',
    resumen: 'Resumen 2',
    fechaPublicacion: '2026-12-16T09:00:00-05:00',
    imagenPrincipal: null,
  },
  {
    id: 'noticia-1',
    titular: 'Noticia 1',
    categoria: 'Institucional',
    resumen: 'Resumen 1',
    fechaPublicacion: '2026-12-16T08:00:00-05:00',
    imagenPrincipal: null,
  },
];

function createPage(
  items: readonly NoticiaResumen[] = MOCK_NEWS,
  total = items.length,
  skip = 0,
  limit = 9,
): NewsPage {
  return {
    items,
    total,
    skip,
    limit,
  };
}

function successState(page: NewsPage = createPage()): NewsPageState {
  return {
    status: 'success',
    data: page,
  };
}

describe('Noticias', () => {
  let fixture: ComponentFixture<Noticias>;

  let component: Noticias;

  let state$: BehaviorSubject<NewsPageState>;

  const noticiasServiceMock = {
    getNewsPage: vi.fn(),
  };

  const noticiaDialogMock = {
    open: vi.fn(),

    isOpening: signal(false),

    error: signal<string | null>(null),

    clearError: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    state$ = new BehaviorSubject<NewsPageState>(successState());

    noticiasServiceMock.getNewsPage.mockReturnValue(state$.asObservable());

    noticiaDialogMock.open.mockResolvedValue(undefined);

    noticiaDialogMock.isOpening.set(false);

    noticiaDialogMock.error.set(null);

    noticiaDialogMock.clearError.mockImplementation(() => {
      noticiaDialogMock.error.set(null);
    });

    TestBed.configureTestingModule({
      imports: [Noticias],

      providers: [
        provideRouter([]),

        {
          provide: NoticiasService,
          useValue: noticiasServiceMock,
        },

        {
          provide: NoticiaDialogService,
          useValue: noticiaDialogMock,
        },
      ],
    });

    // Replace the providers throughout the testing
    // module, including component-level providers.

    TestBed.overrideProvider(NoticiasService, {
      useValue: noticiasServiceMock,
    });

    TestBed.overrideProvider(NoticiaDialogService, {
      useValue: noticiaDialogMock,
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(Noticias);

    component = fixture.componentInstance;

    // Verify that the component receives the mocks
    // instead of the real services.

    expect(fixture.debugElement.injector.get(NoticiasService)).toBe(noticiasServiceMock);

    expect(fixture.debugElement.injector.get(NoticiaDialogService)).toBe(noticiaDialogMock);

    fixture.detectChanges();
  });

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function cards() {
    return fixture.debugElement.queryAll(By.directive(NoticiaCard));
  }

  function paginator(): MatPaginator {
    const element = fixture.debugElement.query(By.directive(MatPaginator));

    expect(element).not.toBeNull();

    return element.componentInstance as MatPaginator;
  }

  function setState(state: NewsPageState): void {
    state$.next(state);

    fixture.detectChanges();
  }

  function changePage(pageIndex: number, pageSize = 9, length = 40, previousPageIndex = 0): void {
    const event: PageEvent = {
      pageIndex,
      pageSize,
      length,
      previousPageIndex,
    };

    component.onPageChange(event);

    fixture.detectChanges();
  }

  // ==========================================
  // COMPONENT INITIALIZATION
  // ==========================================

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should request the first page with nine news entries', () => {
    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledTimes(1);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledWith(0, 9);
  });

  // ==========================================
  // NEWS RENDERING
  // ==========================================

  it('should render the shared news cards', () => {
    expect(cards()).toHaveLength(4);

    expect(root().querySelectorAll('.news-card')).toHaveLength(4);
  });

  it('should preserve the news order', () => {
    const renderedNews = cards().map((element) => {
      const card = element.componentInstance as NoticiaCard;

      return card.noticia().id;
    });

    expect(renderedNews).toEqual(['noticia-4', 'noticia-3', 'noticia-2', 'noticia-1']);
  });

  it('should display the paginator', () => {
    expect(paginator()).toBeTruthy();

    expect(paginator().pageSize).toBe(9);
  });

  it('should preserve the total news count', () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    expect(paginator().length).toBe(40);
  });

  // ==========================================
  // REQUEST STATES
  // ==========================================

  it('should display the loading state', () => {
    setState({
      status: 'loading',
    });

    expect(root().textContent).toContain('Cargando noticias');

    expect(cards()).toHaveLength(0);

    expect(root().querySelector('.spinner-border')).not.toBeNull();
  });

  it('should display the empty state', () => {
    setState({
      status: 'empty',
    });

    expect(root().textContent).toContain('No hay noticias');

    expect(cards()).toHaveLength(0);
  });

  it('should display the error state', () => {
    const message = 'No fue posible cargar las noticias.';

    setState({
      status: 'error',
      message,
    });

    expect(root().textContent).toContain(message);

    expect(root().querySelector('[role="alert"]')).not.toBeNull();

    expect(cards()).toHaveLength(0);
  });

  // ==========================================
  // PAGINATION
  // ==========================================

  it('should request a different page', () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(MOCK_NEWS, 40, 9, 9))),
    );

    changePage(1);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenLastCalledWith(1, 9);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledTimes(2);
  });

  it('should reset the page index when page size changes', () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(MOCK_NEWS, 40, 9, 9))),
    );

    changePage(1, 9);

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(MOCK_NEWS, 40, 0, 18))),
    );

    changePage(1, 18, 40, 1);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenLastCalledWith(0, 18);

    expect(paginator().pageIndex).toBe(0);

    expect(paginator().pageSize).toBe(18);
  });

  it('should not repeat identical pagination requests', () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(MOCK_NEWS, 40, 9, 9))),
    );

    changePage(1);

    const requestCount = noticiasServiceMock.getNewsPage.mock.calls.length;

    changePage(1);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledTimes(requestCount);
  });

  it('should retry the same page after an error', () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of({
        status: 'error',
        message: 'Error de consulta.',
      } satisfies NewsPageState),
    );

    changePage(1);

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(MOCK_NEWS, 40, 9, 9))),
    );

    component.retryNews();

    fixture.detectChanges();

    expect(noticiasServiceMock.getNewsPage).toHaveBeenLastCalledWith(1, 9);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledTimes(3);

    expect(cards()).toHaveLength(4);
  });

  it('should render the selected page results', () => {
    const nextPageNews: readonly NoticiaResumen[] = [
      {
        ...MOCK_NEWS[0],
        id: 'noticia-10',
        titular: 'Noticia de la segunda página',
      },
    ];

    setState(successState(createPage(MOCK_NEWS, 10)));

    noticiasServiceMock.getNewsPage.mockReturnValue(
      of(successState(createPage(nextPageNews, 10, 9, 9))),
    );

    changePage(1, 9, 10);

    expect(cards()).toHaveLength(1);

    expect(root().textContent).toContain('Noticia de la segunda página');

    const card = cards()[0].componentInstance as NoticiaCard;

    expect(card.noticia().id).toBe('noticia-10');
  });

  it('should ignore obsolete page responses', () => {
    const firstPage$ = new Subject<NewsPageState>();

    const secondPage$ = new Subject<NewsPageState>();

    noticiasServiceMock.getNewsPage.mockImplementation((pageIndex: number) => {
      return pageIndex === 1 ? firstPage$.asObservable() : secondPage$.asObservable();
    });

    setState(successState(createPage(MOCK_NEWS, 40)));

    changePage(1);

    changePage(2, 9, 40, 1);

    const currentNews: NoticiaResumen = {
      ...MOCK_NEWS[0],
      id: 'noticia-current',
      titular: 'Noticia vigente',
    };

    secondPage$.next(successState(createPage([currentNews], 40, 18, 9)));

    fixture.detectChanges();

    const obsoleteNews: NoticiaResumen = {
      ...MOCK_NEWS[0],
      id: 'noticia-obsolete',
      titular: 'Noticia obsoleta',
    };

    firstPage$.next(successState(createPage([obsoleteNews], 40, 9, 9)));

    fixture.detectChanges();

    expect(root().textContent).toContain('Noticia vigente');

    expect(root().textContent).not.toContain('Noticia obsoleta');

    expect(cards()).toHaveLength(1);

    firstPage$.complete();

    secondPage$.complete();
  });

  it('should recover when the selected page no longer exists', async () => {
    setState(successState(createPage(MOCK_NEWS, 40)));

    noticiasServiceMock.getNewsPage.mockImplementation((pageIndex: number, pageSize: number) => {
      if (pageIndex > 0) {
        return of(successState(createPage([], 4, pageIndex * pageSize, pageSize)));
      }

      return of(successState(createPage(MOCK_NEWS, 4, 0, pageSize)));
    });

    changePage(3, 9, 40);

    await fixture.whenStable();

    fixture.detectChanges();

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledWith(3, 9);

    expect(noticiasServiceMock.getNewsPage).toHaveBeenLastCalledWith(0, 9);

    expect(paginator().pageIndex).toBe(0);

    expect(cards()).toHaveLength(4);
  });

  // ==========================================
  // NEWS DETAIL DIALOG
  // ==========================================

  it('should open the selected news detail', () => {
    const button = root().querySelector<HTMLButtonElement>('.news-link');

    expect(button).not.toBeNull();

    button!.click();

    expect(noticiaDialogMock.open).toHaveBeenCalledTimes(1);

    expect(noticiaDialogMock.open).toHaveBeenCalledWith('noticia-4');
  });

  it('should not reload during unrelated change detection', () => {
    fixture.detectChanges();

    fixture.detectChanges();

    fixture.detectChanges();

    expect(noticiasServiceMock.getNewsPage).toHaveBeenCalledTimes(1);
  });

  it('should display the dialog opening state', async () => {
    noticiaDialogMock.isOpening.set(true);

    fixture.detectChanges();

    await fixture.whenStable();

    expect(root().textContent).toContain('Abriendo noticia');
  });

  it('should display a dialog opening error', async () => {
    noticiaDialogMock.error.set('No fue posible abrir la noticia.');

    fixture.detectChanges();

    await fixture.whenStable();

    expect(root().textContent).toContain('No fue posible abrir la noticia.');
  });

  it('should dismiss the dialog opening error', async () => {
    noticiaDialogMock.error.set('No fue posible abrir la noticia.');

    fixture.detectChanges();

    const closeButton = root().querySelector<HTMLButtonElement>(
      'button[aria-label="Cerrar mensaje"]',
    );

    expect(closeButton).not.toBeNull();

    closeButton!.click();

    expect(noticiaDialogMock.clearError).toHaveBeenCalledTimes(1);

    expect(noticiaDialogMock.error()).toBeNull();

    await fixture.whenStable();

    fixture.detectChanges();

    expect(root().textContent).not.toContain('No fue posible abrir la noticia.');
  });

  it('should not open a news dialog automatically', () => {
    expect(noticiaDialogMock.open).not.toHaveBeenCalled();
  });
});
