
import {
  Component,
  signal
} from '@angular/core';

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
  BehaviorSubject
} from 'rxjs';

import { Navbar } from './navbar';

import {
  LogoInstitucionalService
} from '../shared/services/logo-institucional.service';

import {
  MediaAsset
} from '../shared/models/media-asset.model';

import {
  RequestState
} from '../shared/models/request-state.model';

@Component({
  template: ''
})
class TestPage {}

describe('Navbar', () => {

  let fixture: ComponentFixture<Navbar>;

  let component: Navbar;

  let router: Router;

  let logoState$: BehaviorSubject<
    RequestState<MediaAsset | null>
  >;

  const getLogoMock = vi.fn();

  const logo: MediaAsset = {
    id: 'logo-1',

    url:
      'https://images.ctfassets.net/space/logo.png',

    titulo: 'Logo CRIDEC',

    descripcion: 'Logo institucional',

    contentType: 'image/png',

    ancho: 800,

    alto: 400
  };

  function query<T extends HTMLElement>(
    selector: string
  ): T {

    return (
      fixture.nativeElement as HTMLElement
    ).querySelector<T>(selector)!;
  }

  function getToggler(): HTMLButtonElement {

    return query<HTMLButtonElement>(
      '.navbar-toggler'
    );
  }

  function getMenu(): HTMLElement {

    return query<HTMLElement>(
      '#navbarNavAltMarkup'
    );
  }

  function getLinks(): HTMLAnchorElement[] {

    return Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLAnchorElement>(
        '.navbar-nav .nav-link'
      )
    );
  }

  function toggleMenu(): void {

    getToggler().click();

    fixture.detectChanges();
  }

  function pressEscape(): KeyboardEvent {

    const event = new KeyboardEvent(
      'keydown',
      {
        key: 'Escape',

        bubbles: true,

        cancelable: true
      }
    );

    getMenu().dispatchEvent(event);

    fixture.detectChanges();

    return event;
  }

  beforeEach(async () => {

    getLogoMock.mockReset();

    logoState$ = new BehaviorSubject<
      RequestState<MediaAsset | null>
    >({
      status: 'success',

      data: logo
    });

    getLogoMock.mockReturnValue(
      logoState$.asObservable()
    );

    TestBed.configureTestingModule({

      imports: [
        Navbar
      ],

      providers: [

        provideRouter([
          {
            path: '',
            component: TestPage
          },
          {
            path: 'institucional',
            component: TestPage
          },
          {
            path: 'afiliados',
            component: TestPage
          },
          {
            path: 'consejerias',
            component: TestPage
          },
          {
            path: 'solicitudes',
            component: TestPage
          },
          {
            path: 'noticias',
            component: TestPage
          },
          {
            path: 'multimedia',
            component: TestPage
          },
          {
            path: 'contacto',
            component: TestPage
          }
        ])

      ]

    });

    TestBed.overrideProvider(
      LogoInstitucionalService,
      {
        useValue: {
          getLogo: getLogoMock
        }
      }
    );

    await TestBed.compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(Navbar);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await router.navigateByUrl('/');

    await fixture.whenStable();

    fixture.detectChanges();
  });

  // ========================================
  // CREACIÓN Y ESTADO INICIAL
  // ========================================

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should initialize with the menu closed', () => {

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should not apply the show class initially', () => {

    expect(
      getMenu().classList.contains('show')
    ).toBe(false);
  });

  it('should expose aria-expanded as false initially', () => {

    expect(
      getToggler().getAttribute('aria-expanded')
    ).toBe('false');
  });

  // ========================================
  // APERTURA Y CIERRE DEL MENÚ
  // ========================================

  it('should open the menu using the toggler', () => {

    toggleMenu();

    expect(component.isMenuOpen()).toBe(true);
  });

  it('should close the menu using the toggler again', () => {

    toggleMenu();

    toggleMenu();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should apply the show class when opening the menu', () => {

    toggleMenu();

    expect(
      getMenu().classList.contains('show')
    ).toBe(true);
  });

  it('should remove the show class when closing the menu', () => {

    toggleMenu();

    toggleMenu();

    expect(
      getMenu().classList.contains('show')
    ).toBe(false);
  });

  // ========================================
  // ACCESIBILIDAD
  // ========================================

  it('should update aria-expanded when opening the menu', () => {

    toggleMenu();

    expect(
      getToggler().getAttribute('aria-expanded')
    ).toBe('true');
  });

  it('should update the accessible label when opening the menu', () => {

    expect(
      getToggler().getAttribute('aria-label')
    ).toBe('Abrir menú');

    toggleMenu();

    expect(
      getToggler().getAttribute('aria-label')
    ).toBe('Cerrar menú');
  });

  it('should associate the toggler with the controlled menu', () => {

    expect(
      getToggler().getAttribute('aria-controls')
    ).toBe(getMenu().id);
  });

  // ========================================
  // NAVEGACIÓN
  // ========================================

  it('should render the eight navigation links', () => {

    const links = getLinks();

    expect(links).toHaveLength(8);

    expect(
      links.map(link =>
        link.getAttribute('href')
      )
    ).toEqual([
      '/',
      '/institucional',
      '/afiliados',
      '/consejerias',
      '/solicitudes',
      '/noticias',
      '/multimedia',
      '/contacto'
    ]);
  });

  it('should close the menu when selecting a navigation link', async () => {

    toggleMenu();

    const link = getLinks().find(
      item =>
        item.getAttribute('href') === '/noticias'
    );

    expect(link).toBeDefined();

    link!.click();

    await fixture.whenStable();

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should close the menu when selecting the brand link', async () => {

    toggleMenu();

    query<HTMLAnchorElement>(
      '.brand-title'
    ).click();

    await fixture.whenStable();

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should close the menu after programmatic navigation', async () => {

    toggleMenu();

    await router.navigateByUrl('/afiliados');

    await fixture.whenStable();

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
  });

  // ========================================
  // NAVEGACIÓN MEDIANTE TECLADO
  // ========================================

  it('should close the mobile menu when pressing Escape', () => {

    vi.spyOn(
      getToggler(),
      'getClientRects'
    ).mockReturnValue({
      length: 1
    } as DOMRectList);

    toggleMenu();

    pressEscape();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should restore focus to the toggler when pressing Escape', () => {

    const toggler = getToggler();

    vi.spyOn(
      toggler,
      'getClientRects'
    ).mockReturnValue({
      length: 1
    } as DOMRectList);

    const focusSpy = vi.spyOn(
      toggler,
      'focus'
    );

    toggleMenu();

    pressEscape();

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('should ignore Escape when the menu is already closed', () => {

    const focusSpy = vi.spyOn(
      getToggler(),
      'focus'
    );

    const event = pressEscape();

    expect(component.isMenuOpen()).toBe(false);

    expect(focusSpy).not.toHaveBeenCalled();

    expect(event.defaultPrevented).toBe(false);
  });

  // ========================================
  // RUTA ACTIVA
  // ========================================

  it('should mark only the current route as active', async () => {

    await router.navigateByUrl('/noticias');

    await fixture.whenStable();

    fixture.detectChanges();

    const activeLinks = getLinks().filter(
      link =>
        link.classList.contains('active')
    );

    expect(activeLinks).toHaveLength(1);

    expect(
      activeLinks[0].getAttribute('href')
    ).toBe('/noticias');

    expect(
      activeLinks[0].getAttribute('aria-current')
    ).toBe('page');
  });

  it('should not depend on Bootstrap JavaScript attributes', () => {

    const toggler = getToggler();

    expect(
      toggler.hasAttribute('data-bs-toggle')
    ).toBe(false);

    expect(
      toggler.hasAttribute('data-bs-target')
    ).toBe(false);
  });

  // ========================================
  // INTEGRACIÓN DEL LOGO INSTITUCIONAL
  // ========================================

  it('should render the institutional logo component', () => {

    expect(
      query('.brand-logo app-logo-institucional')
    ).not.toBeNull();
  });

  it('should render the optimized logo provided by Contentful', () => {

    const image = query<HTMLImageElement>(
      '.brand-logo .institutional-logo'
    );

    expect(image).not.toBeNull();

    expect(
      image.getAttribute('src')
    ).toBe(`${logo.url}?w=360&h=240&q=95&fm=webp`);

    expect(
      image.getAttribute('alt')
    ).toBe('Logo CRIDEC');
  });

  it('should request the institutional logo only once', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getLogoMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should not render a broken logo when Contentful fails', () => {

    logoState$.next({
      status: 'error',

      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    expect(
      query('.brand-logo .institutional-logo')
    ).toBeNull();
  });

  it('should preserve the institutional name when the logo is unavailable', () => {

    logoState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(
      query('.brand-title').textContent
    ).toContain(
      'Consejo Regional Indígena de Caldas - CRIDEC'
    );
  });

  it('should preserve menu functionality when the logo is unavailable', () => {

    logoState$.next({
      status: 'error',

      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    toggleMenu();

    expect(component.isMenuOpen()).toBe(true);

    toggleMenu();

    expect(component.isMenuOpen()).toBe(false);
  });

});
