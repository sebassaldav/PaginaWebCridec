
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { BehaviorSubject } from 'rxjs';

import { Home } from './home';

import {
  NoticiasService
} from '../noticias/services/noticias.service';

import {
  NoticiaDialogService
} from '../noticias/services/noticia-dialog.service';

import {
  NoticiaResumen
} from '../noticias/models/noticia.model';

import {
  RequestState
} from '../shared/models/request-state.model';

import {
  PresentacionHomeService
} from './services/presentacion-home.service';

import {
  PresentacionHome
} from './models/presentacion-home.model';

describe('Home', () => {

  let component: Home;
  let fixture: ComponentFixture<Home>;

  /* ========================================
     DATOS DE PRUEBA - NOTICIAS
     ======================================== */

  const noticias: readonly NoticiaResumen[] = [
    {
      id: 'noticia-1',

      titular: 'Primera noticia',

      resumen: 'Resumen de la primera noticia.',

      categoria: 'Institucional',

      fechaPublicacion: '2026-12-16T12:00:00Z',

      imagenPrincipal: null
    },
    {
      id: 'noticia-2',

      titular: 'Segunda noticia',

      resumen: 'Resumen de la segunda noticia.',

      categoria: 'Cultura',

      fechaPublicacion: '2026-12-15T12:00:00Z',

      imagenPrincipal: null
    },
    {
      id: 'noticia-3',

      titular: 'Tercera noticia',

      resumen: 'Resumen de la tercera noticia.',

      categoria: 'Territorio',

      fechaPublicacion: '2026-12-14T12:00:00Z',

      imagenPrincipal: null
    }
  ];

  /* ========================================
     DATOS DE PRUEBA - PRESENTACIÓN
     ======================================== */

  const presentacion: PresentacionHome = {
    id: 'presentacion-1',

    titulo: 'Presentación institucional',

    contenido: 'Primer párrafo.\n\nSegundo párrafo.',

    cantidadCabildos: 16,

    cantidadMunicipios: 10,

    poblacionIndigena: '72 mil+',

    bannerIzquierdo: {
      id: 'banner-izquierdo',

      url:
        'https://images.ctfassets.net/space/izquierdo.png',

      titulo: 'Banner izquierdo',

      descripcion: 'Imagen institucional izquierda',

      contentType: 'image/png',

      ancho: 600,

      alto: 1800
    },

    bannerDerecho: {
      id: 'banner-derecho',

      url:
        'https://images.ctfassets.net/space/derecho.png',

      titulo: 'Banner derecho',

      descripcion: 'Imagen institucional derecha',

      contentType: 'image/png',

      ancho: 600,

      alto: 1800
    }
  };

  /* ========================================
     ESTADOS Y MOCKS
     ======================================== */

  let noticiasState$: BehaviorSubject<
    RequestState<readonly NoticiaResumen[]>
  >;

  let presentacionState$: BehaviorSubject<
    RequestState<PresentacionHome | null>
  >;

  const getLatestNewsMock = vi.fn();

  const getPresentacionMock = vi.fn();

  const openDialogMock = vi.fn();

  const clearDialogErrorMock = vi.fn();

  const isOpeningDialog = signal(false);

  const dialogError = signal<string | null>(null);

  /* ========================================
     FUNCIONES AUXILIARES
     ======================================== */

  function query<T extends HTMLElement = HTMLElement>(
    selector: string
  ): T | null {

    return (
      fixture.nativeElement as HTMLElement
    ).querySelector<T>(selector);
  }

  function queryAll<T extends HTMLElement = HTMLElement>(
    selector: string
  ): T[] {

    return Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<T>(selector)
    );
  }

  /* ========================================
     CONFIGURACIÓN
     ======================================== */

  beforeEach(async () => {

    getLatestNewsMock.mockReset();

    getPresentacionMock.mockReset();

    openDialogMock.mockReset();

    clearDialogErrorMock.mockReset();

    isOpeningDialog.set(false);

    dialogError.set(null);

    noticiasState$ = new BehaviorSubject<
      RequestState<readonly NoticiaResumen[]>
    >({
      status: 'success',

      data: noticias
    });

    presentacionState$ = new BehaviorSubject<
      RequestState<PresentacionHome | null>
    >({
      status: 'success',

      data: presentacion
    });

    getLatestNewsMock.mockReturnValue(
      noticiasState$.asObservable()
    );

    getPresentacionMock.mockReturnValue(
      presentacionState$.asObservable()
    );

    openDialogMock.mockResolvedValue(undefined);

    clearDialogErrorMock.mockImplementation(() => {

      dialogError.set(null);
    });

    TestBed.configureTestingModule({
      imports: [
        Home
      ],

      providers: [
        provideRouter([])
      ]
    });

    TestBed.overrideProvider(
      NoticiasService,
      {
        useValue: {
          getLatestNews: getLatestNewsMock
        }
      }
    );

    TestBed.overrideProvider(
      PresentacionHomeService,
      {
        useValue: {
          getPresentacion: getPresentacionMock
        }
      }
    );

    TestBed.overrideProvider(
      NoticiaDialogService,
      {
        useValue: {
          open: openDialogMock,

          clearError: clearDialogErrorMock,

          isOpening: isOpeningDialog.asReadonly(),

          error: dialogError.asReadonly()
        }
      }
    );

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(Home);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  /* ========================================
     PRUEBAS EXISTENTES - NOTICIAS Y HOME
     ======================================== */

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should request the latest news only once', () => {

    expect(getLatestNewsMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render three news cards', () => {

    const cards = queryAll(
      '.news-section app-noticia-card'
    );

    expect(cards).toHaveLength(3);
  });

  it('should preserve the news order', () => {

    const cards = queryAll(
      '.news-section app-noticia-card'
    );

    expect(cards).toHaveLength(3);

    expect(cards[0].textContent)
      .toContain(noticias[0].titular);

    expect(cards[1].textContent)
      .toContain(noticias[1].titular);

    expect(cards[2].textContent)
      .toContain(noticias[2].titular);
  });

  it('should display the loading state', () => {

    noticiasState$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    const state = query(
      '.news-section .news-state'
    );

    expect(state).not.toBeNull();

    expect(
      state?.querySelector('.spinner-border')
    ).not.toBeNull();

    expect(
      queryAll('.news-section app-noticia-card')
    ).toHaveLength(0);
  });

  it('should display the empty state', () => {

    noticiasState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    const state = query(
      '.news-section .news-state'
    );

    expect(state).not.toBeNull();

    expect(
      state?.querySelector('.bi-newspaper')
    ).not.toBeNull();

    expect(
      queryAll('.news-section app-noticia-card')
    ).toHaveLength(0);
  });

  it('should display the error state', () => {

    noticiasState$.next({
      status: 'error',

      message: 'No fue posible cargar las noticias.'
    });

    fixture.detectChanges();

    const alert = query(
      '.news-section .news-state-error'
    );

    expect(alert).not.toBeNull();

    expect(alert?.textContent)
      .toContain(
        'No fue posible cargar las noticias.'
      );
  });

  it('should retry the news request', () => {

    noticiasState$.next({
      status: 'error',

      message: 'Error de noticias.'
    });

    fixture.detectChanges();

    const button = query<HTMLButtonElement>(
      '.news-section .news-retry-button'
    );

    expect(button).not.toBeNull();

    button!.click();

    fixture.detectChanges();

    expect(getLatestNewsMock)
      .toHaveBeenCalledTimes(2);

    expect(getPresentacionMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should provide a link to all news', () => {

    const link = query<HTMLAnchorElement>(
      '.news-section a[href="/noticias"]'
    );

    expect(link).not.toBeNull();

    expect(link?.getAttribute('href'))
      .toBe('/noticias');
  });

  it('should open the selected news detail', () => {

    const button = query<HTMLButtonElement>(
      '.news-section app-noticia-card button.news-link'
    );

    expect(button).not.toBeNull();

    button!.click();

    expect(openDialogMock)
      .toHaveBeenCalledExactlyOnceWith(
        noticias[0].id
      );
  });

  it('should preserve the institutional introduction', () => {

    const section = query(
      '.about-section'
    );

    expect(section).not.toBeNull();

    expect(section?.textContent)
      .toContain(presentacion.titulo);

    expect(section?.textContent)
      .toContain('Primer párrafo.');

    expect(section?.textContent)
      .toContain('Segundo párrafo.');
  });

  it('should preserve the information of interest section', () => {

    const section = query(
      '.interest-section'
    );

    expect(section).not.toBeNull();

    expect(section?.textContent)
      .toContain('INFORMACIÓN DE INTERÉS');

    expect(
      queryAll('.interest-section .interest-card')
    ).toHaveLength(3);
  });

  it('should not reload news during unrelated change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getLatestNewsMock)
      .toHaveBeenCalledTimes(1);

    expect(getPresentacionMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should display the dialog opening state', () => {

    isOpeningDialog.set(true);

    fixture.detectChanges();

    const section = query(
      '.news-section'
    );

    expect(section?.textContent)
      .toContain('Abriendo noticia');
  });

  it('should display a dialog opening error', () => {

    dialogError.set(
      'No fue posible abrir la noticia.'
    );

    fixture.detectChanges();

    const alert = query(
      '.news-section .alert-warning'
    );

    expect(alert).not.toBeNull();

    expect(alert?.textContent)
      .toContain(
        'No fue posible abrir la noticia.'
      );
  });

  it('should dismiss the dialog opening error', () => {

    dialogError.set(
      'No fue posible abrir la noticia.'
    );

    fixture.detectChanges();

    const button = query<HTMLButtonElement>(
      '.news-section .alert-warning .btn-close'
    );

    expect(button).not.toBeNull();

    button!.click();

    fixture.detectChanges();

    expect(clearDialogErrorMock)
      .toHaveBeenCalledTimes(1);

    expect(
      query('.news-section .alert-warning')
    ).toBeNull();
  });

  it('should not open a news dialog automatically', () => {

    expect(openDialogMock)
      .not.toHaveBeenCalled();
  });

  /* ========================================
     NUEVAS PRUEBAS - PRESENTACIÓN
     ======================================== */

  it('should request the presentation only once', () => {

    expect(getPresentacionMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render the presentation title', () => {

    const title = query(
      '.presentation-title'
    );

    expect(title).not.toBeNull();

    expect(title?.textContent?.trim())
      .toBe(presentacion.titulo);
  });

  it('should render the presentation content', () => {

    const content = query(
      '.presentation-text'
    );

    expect(content).not.toBeNull();

    expect(content?.textContent)
      .toContain(presentacion.contenido);

    expect(
      content?.classList.contains('cms-text')
    ).toBe(true);
  });

  it('should render both banners', () => {

    const images = queryAll<HTMLImageElement>(
      '.presentation-banner img'
    );

    expect(images).toHaveLength(2);

    expect(
      query('.banner-left img')
    ).not.toBeNull();

    expect(
      query('.banner-right img')
    ).not.toBeNull();

    const layout = query(
      '.presentation-layout'
    );

    expect(
      layout?.classList.contains('with-left-banner')
    ).toBe(true);

    expect(
      layout?.classList.contains('with-right-banner')
    ).toBe(true);
  });

  it('should preserve original banner URLs', () => {

    const left = query<HTMLImageElement>(
      '.banner-left img'
    );

    const right = query<HTMLImageElement>(
      '.banner-right img'
    );

    expect(left?.getAttribute('src'))
      .toBe(presentacion.bannerIzquierdo?.url);

    expect(right?.getAttribute('src'))
      .toBe(presentacion.bannerDerecho?.url);

    expect(left?.getAttribute('width'))
      .toBe('600');

    expect(left?.getAttribute('height'))
      .toBe('1800');
  });

  it('should render accessible banner descriptions', () => {

    const left = query<HTMLImageElement>(
      '.banner-left img'
    );

    const right = query<HTMLImageElement>(
      '.banner-right img'
    );

    expect(left?.getAttribute('alt'))
      .toBe(
        presentacion.bannerIzquierdo?.descripcion
      );

    expect(right?.getAttribute('alt'))
      .toBe(
        presentacion.bannerDerecho?.descripcion
      );
  });

  it('should render the three institutional indicators', () => {

    const indicators = queryAll(
      '.presentation-indicator strong'
    );

    expect(indicators).toHaveLength(3);

    expect(
      indicators.map(
        element => element.textContent?.trim()
      )
    ).toEqual([
      '16',
      '10',
      '72 mil+'
    ]);
  });

  it('should link to the institutional history section', () => {

  const link = query<HTMLAnchorElement>(
    '.presentation-action a'
  );

  expect(link).not.toBeNull();

  expect(link?.getAttribute('href'))
    .toBe('/institucional#historia');

  expect(link?.textContent)
    .toContain('Conoce más sobre nosotros');
});

  it('should link to pronouncements', () => {

    const link = query<HTMLAnchorElement>(
      '.interest-link[href="/solicitudes"]'
    );

    expect(link).not.toBeNull();

    expect(link?.textContent)
      .toContain('Pronunciamientos');
  });

  it('should link to affiliates', () => {

    const link = query<HTMLAnchorElement>(
      '.interest-link[href="/afiliados"]'
    );

    expect(link).not.toBeNull();

    expect(link?.textContent)
      .toContain('Afiliados');
  });

  it('should link to multimedia', () => {

    const link = query<HTMLAnchorElement>(
      '.interest-link[href="/multimedia"]'
    );

    expect(link).not.toBeNull();

    expect(link?.textContent)
      .toContain('Multimedia');
  });

  it('should handle missing banners', () => {

    presentacionState$.next({
      status: 'success',

      data: {
        ...presentacion,

        bannerIzquierdo: null,

        bannerDerecho: null
      }
    });

    fixture.detectChanges();

    expect(
      queryAll('.presentation-banner')
    ).toHaveLength(0);

    expect(
      query('.presentation-main')
    ).not.toBeNull();

    const layout = query(
      '.presentation-layout'
    );

    expect(
      layout?.classList.contains('with-left-banner')
    ).toBe(false);

    expect(
      layout?.classList.contains('with-right-banner')
    ).toBe(false);
  });

  it('should handle banner loading errors', () => {

    const image = query<HTMLImageElement>(
      '.banner-left img'
    );

    expect(image).not.toBeNull();

    image!.dispatchEvent(
      new Event('error')
    );

    fixture.detectChanges();

    expect(
      query('.banner-left')
    ).toBeNull();

    expect(
      query('.banner-right')
    ).not.toBeNull();

    expect(
      query('.presentation-main')
    ).not.toBeNull();

    expect(
      query('.presentation-layout')
        ?.classList.contains('with-left-banner')
    ).toBe(false);
  });

  it('should render the presentation loading state', () => {

    presentacionState$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    const section = query(
      '.about-section'
    );

    expect(section?.textContent)
      .toContain(
        'Cargando presentación institucional'
      );

    expect(
      query('.about-section .spinner-border')
    ).not.toBeNull();

    expect(
      query('.presentation-main')
    ).toBeNull();
  });

  it('should render the presentation empty state', () => {

    presentacionState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    const section = query(
      '.about-section'
    );

    expect(section?.textContent)
      .toContain(
        'La presentación institucional'
      );

    expect(
      query('.about-section .bi-info-circle')
    ).not.toBeNull();

    expect(
      query('.presentation-main')
    ).toBeNull();
  });

  it('should render the presentation error state', () => {

    presentacionState$.next({
      status: 'error',

      message: 'Error de presentación.'
    });

    fixture.detectChanges();

    const alert = query(
      '.about-section [role="alert"]'
    );

    expect(alert).not.toBeNull();

    expect(alert?.textContent)
      .toContain('Error de presentación.');

    expect(
      query('.about-section .news-retry-button')
    ).not.toBeNull();
  });

  it('should retry the presentation request', () => {

    presentacionState$.next({
      status: 'error',

      message: 'Error de presentación.'
    });

    fixture.detectChanges();

    const button = query<HTMLButtonElement>(
      '.about-section .news-retry-button'
    );

    expect(button).not.toBeNull();

    button!.click();

    fixture.detectChanges();

    expect(getPresentacionMock)
      .toHaveBeenCalledTimes(2);

    expect(getLatestNewsMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should keep the news section available when presentation fails', () => {

    presentacionState$.next({
      status: 'error',

      message: 'Error de presentación.'
    });

    fixture.detectChanges();

    expect(
      query('.about-section [role="alert"]')
    ).not.toBeNull();

    expect(
      query('.news-section')
    ).not.toBeNull();

    expect(
      queryAll('.news-section app-noticia-card')
    ).toHaveLength(3);

    expect(
      queryAll('.interest-section .interest-card')
    ).toHaveLength(3);

    expect(getLatestNewsMock)
      .toHaveBeenCalledTimes(1);
  });

});
