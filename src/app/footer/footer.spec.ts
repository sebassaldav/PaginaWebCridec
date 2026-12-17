import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { BehaviorSubject } from 'rxjs';

import { Footer } from './footer';

import {
  LogoInstitucionalService
} from '../shared/services/logo-institucional.service';

import {
  InformacionContactoService
} from '../shared/services/informacion-contacto.service';

import {
  MediaAsset
} from '../shared/models/media-asset.model';

import {
  InformacionContacto
} from '../shared/models/informacion-contacto.model';

import {
  RequestState
} from '../shared/models/request-state.model';

describe('Footer', () => {

  let fixture: ComponentFixture<Footer>;
  let component: Footer;

  let logoState$: BehaviorSubject<
    RequestState<MediaAsset | null>
  >;

  let contactoState$: BehaviorSubject<
    RequestState<InformacionContacto | null>
  >;

  const getLogoMock = vi.fn();

  const getInformacionContactoMock = vi.fn();

  const logo: MediaAsset = {
    id: 'logo-1',
    url: 'https://images.ctfassets.net/space/logo.png',
    titulo: 'Logo CRIDEC',
    descripcion: 'Logo institucional',
    contentType: 'image/png',
    ancho: 800,
    alto: 400
  };

  const contacto: InformacionContacto = {
    id: 'contacto-1',
    nombreInstitucional: 'Institución de prueba',
    direccion: 'Dirección institucional de prueba',
    telefono: '312 722 7662',
    telefonoEnlace: '3127227662',
    correosElectronicos: [
      'contacto@example.com'
    ],
    horarioAtencion: 'Horario institucional de prueba',
    ubicacion: {
      lat: 5.4104944,
      lon: -75.701819
    },
    redesSociales: [
      {
        tipo: 'facebook',
        nombre: 'Facebook',
        url: 'https://www.facebook.com/cridec',
        icono: 'bi-facebook'
      },
      {
        tipo: 'instagram',
        nombre: 'Instagram',
        url: 'https://www.instagram.com/cridec',
        icono: 'bi-instagram'
      }
    ]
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

  function getText(): string {

    return (
      fixture.nativeElement as HTMLElement
    ).textContent ?? '';

  }

  function getLinks(): Array<string | null> {

    return Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll('a')
    ).map(
      link => link.getAttribute('href')
    );

  }

  function setContactoState(
    state: RequestState<InformacionContacto | null>
  ): void {

    contactoState$.next(state);

    fixture.detectChanges();

  }

  function setContacto(
    overrides: Partial<InformacionContacto>
  ): void {

    setContactoState({
      status: 'success',
      data: {
        ...contacto,
        ...overrides
      }
    });

  }

  beforeEach(async () => {

    getLogoMock.mockReset();

    getInformacionContactoMock.mockReset();

    logoState$ = new BehaviorSubject<
      RequestState<MediaAsset | null>
    >({
      status: 'success',
      data: logo
    });

    contactoState$ = new BehaviorSubject<
      RequestState<InformacionContacto | null>
    >({
      status: 'success',
      data: contacto
    });

    getLogoMock.mockReturnValue(
      logoState$.asObservable()
    );

    getInformacionContactoMock.mockReturnValue(
      contactoState$.asObservable()
    );

    TestBed.configureTestingModule({
      imports: [Footer],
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

    TestBed.overrideProvider(
      InformacionContactoService,
      {
        useValue: {
          getInformacionContacto:
            getInformacionContactoMock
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
    ).toBe(
      `${logo.url}?w=360&h=240&q=95&fm=webp`
    );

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

    expect(
      getLogoMock
    ).toHaveBeenCalledTimes(1);

  });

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

  it('should preserve the institutional content when the logo is unavailable', () => {

    logoState$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(getText()).toContain('CRIDEC');

  });

  it('should preserve footer links when the logo request fails', () => {

    const originalLinks = getLinks();

    expect(
      originalLinks.length
    ).toBeGreaterThan(0);

    logoState$.next({
      status: 'error',
      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    expect(getLinks()).toEqual(
      originalLinks
    );

  });

  // ========================================
  // INFORMACIÓN DE CONTACTO
  // ========================================

  it('should request contact information only once', () => {

    fixture.detectChanges();
    fixture.detectChanges();

    expect(
      getInformacionContactoMock
    ).toHaveBeenCalledTimes(1);

  });

  it('should render the dynamic institutional name', () => {

    expect(
      query('.footer-nombre')?.textContent
    ).toContain(
      contacto.nombreInstitucional
    );

  });

  it('should render the dynamic address', () => {

    expect(
      query('.footer-direccion')?.textContent
    ).toContain(contacto.direccion);

  });

  it('should render the dynamic phone number', () => {

    expect(
      query('.footer-telefono')?.textContent
    ).toContain(contacto.telefono);

  });

  it('should render a valid telephone link', () => {

    expect(
      query('.footer-telefono a')
        ?.getAttribute('href')
    ).toBe('tel:3127227662');

  });

  it('should render the phone without a link when invalid', () => {

    setContacto({
      telefonoEnlace: null
    });

    expect(
      query('.footer-telefono a')
    ).toBeNull();

    expect(
      query('.footer-telefono')?.textContent
    ).toContain(contacto.telefono);

  });

  it('should not render contact email addresses in the footer', () => {

    expect(
      query('a[href^="mailto:"]')
    ).toBeNull();

    expect(getText()).not.toContain(
      'contacto@example.com'
    );

  });

  it('should not render business hours in the footer', () => {

    expect(getText()).not.toContain(
      contacto.horarioAtencion
    );

  });

  // ========================================
  // REDES SOCIALES
  // ========================================

  it('should render the shared social networks component', () => {

    expect(
      query('app-redes-sociales')
    ).not.toBeNull();

  });

  it('should use the footer social networks variant', () => {

    expect(
      query('.redes-sociales--footer')
    ).not.toBeNull();

  });

  it('should render dynamic social network URLs', () => {

    const links = Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLAnchorElement>(
        'app-redes-sociales .red-social'
      )
    );

    expect(
      links.map(link => link.getAttribute('href'))
    ).toEqual(
      contacto.redesSociales.map(red => red.url)
    );

  });

  it('should hide social networks when unavailable', () => {

    setContacto({
      redesSociales: []
    });

    expect(
      query('app-redes-sociales')
    ).toBeNull();

    expect(getText()).toContain(
      'Redes sociales no disponibles.'
    );

  });

  // ========================================
  // ESTADOS DE INFORMACIÓN DE CONTACTO
  // ========================================

  it('should render the loading state', () => {

    setContactoState({
      status: 'loading'
    });

    expect(
      query('.footer-estado')?.textContent
    ).toContain('Cargando información');

    expect(
      query('.footer-direccion')
    ).toBeNull();

  });

  it('should render the empty state', () => {

    setContactoState({
      status: 'empty'
    });

    expect(
      query('.footer-estado')?.textContent
    ).toContain(
      'Información no disponible.'
    );

    expect(
      query('app-redes-sociales')
    ).toBeNull();

  });

  it('should render the error state', () => {

    setContactoState({
      status: 'error',
      message: 'Error de Contentful.'
    });

    expect(
      query('.footer-estado')?.textContent
    ).toContain(
      'Información temporalmente no disponible.'
    );

    expect(
      query('.footer-direccion')
    ).toBeNull();

  });

  it('should handle a null success response', () => {

    setContactoState({
      status: 'success',
      data: null
    });

    expect(
      query('.footer-direccion')
    ).toBeNull();

    expect(
      query('.footer-estado')?.textContent
    ).toContain(
      'Información no disponible.'
    );

  });

  it('should preserve the institutional fallback name', () => {

    setContactoState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(
      query('.footer-nombre')?.textContent
    ).toContain(
      'Consejo Regional Indígena de Caldas'
    );

  });

  it('should remove contact links when contact information fails', () => {

    setContactoState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(
      query('a[href^="tel:"]')
    ).toBeNull();

    expect(
      query('app-redes-sociales')
    ).toBeNull();

  });

  it('should preserve the logo when contact information fails', () => {

    setContactoState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(getImage()).not.toBeNull();

  });

  it('should preserve the institutional tagline', () => {

    setContactoState({
      status: 'empty'
    });

    expect(
      query('.footer-tagline')?.textContent
    ).toContain(
      'Tejiendo caminos de lucha y resistencia'
    );

  });

  it('should preserve the development credits', () => {

    setContactoState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(
      query('.footer-bottom')?.textContent
    ).toContain(
      'Desarrollado por: JSSV'
    );

  });

  it('should update contact information when data changes', () => {

    setContacto({
      direccion: 'Nueva dirección institucional'
    });

    expect(
      query('.footer-direccion')?.textContent
    ).toContain(
      'Nueva dirección institucional'
    );

  });

});