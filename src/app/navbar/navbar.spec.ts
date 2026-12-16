
import { Component } from '@angular/core';

import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  provideRouter,
  Router,
  Routes
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { Navbar } from './navbar';

@Component({
  template: ''
})
class TestPage {}

const routes: Routes = [
  { path: '', component: TestPage },
  { path: 'institucional', component: TestPage },
  { path: 'afiliados', component: TestPage },
  { path: 'consejerias', component: TestPage },
  { path: 'solicitudes', component: TestPage },
  { path: 'noticias', component: TestPage },
  { path: 'multimedia', component: TestPage },
  { path: 'contacto', component: TestPage }
];

describe('Navbar', () => {

  let fixture: ComponentFixture<Navbar>;

  let component: Navbar;

  let router: Router;

  let element: HTMLElement;

  function getToggler(): HTMLButtonElement {

    return element.querySelector<HTMLButtonElement>(
      '.navbar-toggler'
    )!;

  }

  function getMenu(): HTMLElement {

    return element.querySelector<HTMLElement>(
      '#navbarNavAltMarkup'
    )!;

  }

  function getLinks(): HTMLAnchorElement[] {

    return Array.from(
      element.querySelectorAll<HTMLAnchorElement>(
        '.navbar-nav .nav-link'
      )
    );

  }

  function openMenu(): void {

    getToggler().click();

    fixture.detectChanges();

  }

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter(routes)
      ]
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(Navbar);

    component = fixture.componentInstance;

    element = fixture.nativeElement;

    fixture.detectChanges();

    await router.navigateByUrl('/');

    await fixture.whenStable();

    fixture.detectChanges();

  });

  it('should create the component', () => {

    expect(component).toBeTruthy();

  });

  it('should initialize with the menu closed', () => {

    expect(component.isMenuOpen()).toBe(false);

  });

  it('should not apply the show class initially', () => {

    expect(getMenu().classList.contains('show')).toBe(false);

  });

  it('should expose aria-expanded as false initially', () => {

    expect(
      getToggler().getAttribute('aria-expanded')
    ).toBe('false');

  });

  it('should open the menu using the toggler', () => {

    openMenu();

    expect(component.isMenuOpen()).toBe(true);

  });

  it('should close the menu using the toggler again', () => {

    openMenu();

    getToggler().click();

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);

  });

  it('should apply the show class when opening the menu', () => {

    openMenu();

    expect(getMenu().classList.contains('show')).toBe(true);

  });

  it('should remove the show class when closing the menu', () => {

    openMenu();

    component.closeMenu();

    fixture.detectChanges();

    expect(getMenu().classList.contains('show')).toBe(false);

  });

  it('should update aria-expanded when opening the menu', () => {

    openMenu();

    expect(
      getToggler().getAttribute('aria-expanded')
    ).toBe('true');

  });

  it('should update the accessible label when opening the menu', () => {

    expect(
      getToggler().getAttribute('aria-label')
    ).toBe('Abrir menú');

    openMenu();

    expect(
      getToggler().getAttribute('aria-label')
    ).toBe('Cerrar menú');

  });

  it('should associate the toggler with the controlled menu', () => {

    expect(
      getToggler().getAttribute('aria-controls')
    ).toBe(getMenu().id);

  });

  it('should render the eight navigation links', () => {

    expect(getLinks()).toHaveLength(8);

  });

  it('should close the menu when selecting a navigation link', async () => {

    openMenu();

    const newsLink = getLinks().find(
      link => link.getAttribute('href') === '/noticias'
    )!;

    newsLink.click();

    expect(component.isMenuOpen()).toBe(false);

    await fixture.whenStable();

    fixture.detectChanges();

    expect(router.url).toBe('/noticias');

  });

  it('should close the menu when selecting the brand link', async () => {

    openMenu();

    const brandLink = element.querySelector<HTMLAnchorElement>(
      '.brand-title'
    )!;

    brandLink.click();

    expect(component.isMenuOpen()).toBe(false);

    await fixture.whenStable();

  });

  it('should close the menu after programmatic navigation', async () => {

    openMenu();

    await router.navigateByUrl('/institucional');

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);

  });

  it('should close the mobile menu when pressing Escape', () => {

    openMenu();

    const toggler = getToggler();

    const rectsSpy = vi
      .spyOn(toggler, 'getClientRects')
      .mockReturnValue({
        length: 1
      } as DOMRectList);

    try {

      getMenu().dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true
        })
      );

      fixture.detectChanges();

      expect(component.isMenuOpen()).toBe(false);

    } finally {

      rectsSpy.mockRestore();

    }

  });

  it('should restore focus to the toggler when pressing Escape', () => {

    openMenu();

    const toggler = getToggler();

    const rectsSpy = vi
      .spyOn(toggler, 'getClientRects')
      .mockReturnValue({
        length: 1
      } as DOMRectList);

    const focusSpy = vi.spyOn(toggler, 'focus');

    try {

      getMenu().dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true
        })
      );

      expect(focusSpy).toHaveBeenCalledTimes(1);

    } finally {

      focusSpy.mockRestore();

      rectsSpy.mockRestore();

    }

  });

  it('should ignore Escape when the menu is already closed', () => {

    const toggler = getToggler();

    const focusSpy = vi.spyOn(toggler, 'focus');

    try {

      getMenu().dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true
        })
      );

      expect(component.isMenuOpen()).toBe(false);

      expect(focusSpy).not.toHaveBeenCalled();

    } finally {

      focusSpy.mockRestore();

    }

  });

  it('should mark only the current route as active', async () => {

    await router.navigateByUrl('/noticias');

    await fixture.whenStable();

    fixture.detectChanges();

    const activeLinks = getLinks().filter(
      link => link.classList.contains('active')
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

    expect(
      element.querySelector('[data-bs-toggle]')
    ).toBeNull();

    expect(
      element.querySelector('[data-bs-target]')
    ).toBeNull();

  });

});
