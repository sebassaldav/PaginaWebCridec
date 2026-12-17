
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  provideRouter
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

import { Footer } from './footer';

import {
  LogoInstitucionalService
} from '../shared/services/logo-institucional.service';

import {
  MediaAsset
} from '../shared/models/media-asset.model';

import {
  RequestState
} from '../shared/models/request-state.model';

describe('Footer', () => {

  let fixture: ComponentFixture<Footer>;

  let component: Footer;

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
  ): T | null {

    return (
      fixture.nativeElement as HTMLElement
    ).querySelector<T>(selector);
  }

  function getImage(): HTMLImageElement | null {

    return query<HTMLImageElement>(
      '.footer-logo .institutional-logo'
    );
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
        Footer
      ],

      providers: [
        provideRouter([])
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

    fixture = TestBed.createComponent(Footer);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  // ========================================
  // CREACIÓN DEL COMPONENTE
  // ========================================

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  // ========================================
  // LOGO INSTITUCIONAL
  // ========================================

  it('should render the institutional logo component', () => {

    expect(
      query('.footer-logo app-logo-institucional')
    ).not.toBeNull();
  });

  it('should render the optimized logo provided by Contentful', () => {

    expect(getImage()).not.toBeNull();

    expect(
      getImage()?.getAttribute('src')
    ).toBe(`${logo.url}?w=360&h=240&q=95&fm=webp`);
  });

  it('should provide accessible alternative text', () => {

    expect(
      getImage()?.getAttribute('alt')
    ).toBe('Logo CRIDEC');
  });

  it('should preserve the original image dimensions', () => {

    expect(
      getImage()?.getAttribute('width')
    ).toBe('800');

    expect(
      getImage()?.getAttribute('height')
    ).toBe('400');
  });

  it('should request the logo only once', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getLogoMock)
      .toHaveBeenCalledTimes(1);
  });

  // ========================================
  // ESTADOS DE LA CONSULTA
  // ========================================

  it('should not render an image while loading', () => {

    logoState$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should not render an image when the logo is unavailable', () => {

    logoState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should not render an image when Contentful fails', () => {

    logoState$.next({
      status: 'error',

      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should hide the logo when the image fails to load', () => {

    const image = getImage();

    expect(image).not.toBeNull();

    image!.dispatchEvent(
      new Event('error')
    );

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  // ========================================
  // CONSERVACIÓN DEL FOOTER
  // ========================================

  it('should preserve the institutional content when the logo is unavailable', () => {

    logoState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    const content = (
      fixture.nativeElement as HTMLElement
    ).textContent ?? '';

    expect(content).toContain('CRIDEC');
  });

  it('should preserve footer links when Contentful fails', () => {

    const element =
      fixture.nativeElement as HTMLElement;

    const originalLinks = Array.from(
      element.querySelectorAll('a')
    ).map(
      link => link.getAttribute('href')
    );

    expect(originalLinks.length)
      .toBeGreaterThan(0);

    logoState$.next({
      status: 'error',

      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    const currentLinks = Array.from(
      element.querySelectorAll('a')
    ).map(
      link => link.getAttribute('href')
    );

    expect(currentLinks)
      .toEqual(originalLinks);
  });

});
