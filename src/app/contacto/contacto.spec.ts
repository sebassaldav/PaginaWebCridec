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

import { BehaviorSubject } from 'rxjs';

import { Contacto } from './contacto';

import {
  InformacionContactoService
} from '../shared/services/informacion-contacto.service';

import {
  InformacionContacto
} from '../shared/models/informacion-contacto.model';

import {
  RequestState
} from '../shared/models/request-state.model';

describe('Contacto', () => {

  let component: Contacto;
  let fixture: ComponentFixture<Contacto>;

  let contactoState$: BehaviorSubject<
    RequestState<InformacionContacto | null>
  >;

  const getInformacionContactoMock = vi.fn();

  const contacto: InformacionContacto = {
    id: 'contacto-1',
    nombreInstitucional: 'Institución de prueba',
    direccion: 'Dirección institucional de prueba',
    telefono: '312 722 7662',
    telefonoEnlace: '3127227662',
    correosElectronicos: [
      'contacto@example.com',
      'informacion@example.com'
    ],
    horarioAtencion: 'Lunes a viernes\n8:00 a.m. a 5:00 p.m.',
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

  function getText(): string {

    return (
      fixture.nativeElement as HTMLElement
    ).textContent ?? '';

  }

  function setState(
    state: RequestState<InformacionContacto | null>
  ): void {

    contactoState$.next(state);

    fixture.detectChanges();

  }

  function setContacto(
    overrides: Partial<InformacionContacto>
  ): void {

    setState({
      status: 'success',
      data: {
        ...contacto,
        ...overrides
      }
    });

  }

  beforeEach(async () => {

    getInformacionContactoMock.mockReset();

    contactoState$ = new BehaviorSubject<
      RequestState<InformacionContacto | null>
    >({
      status: 'success',
      data: contacto
    });

    getInformacionContactoMock.mockReturnValue(
      contactoState$.asObservable()
    );

    TestBed.configureTestingModule({
      imports: [Contacto]
    });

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

    fixture = TestBed.createComponent(Contacto);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

  });

  // ========================================
  // CREACIÓN Y SERVICIO COMPARTIDO
  // ========================================

  it('should create the component', () => {

    expect(component).toBeTruthy();

  });

  it('should request contact information only once', () => {

    fixture.detectChanges();
    fixture.detectChanges();

    expect(
      getInformacionContactoMock
    ).toHaveBeenCalledTimes(1);

  });

  // ========================================
  // INFORMACIÓN INSTITUCIONAL
  // ========================================

  it('should render the institutional name', () => {

    expect(
      query('.contacto-nombre')?.textContent
    ).toContain(contacto.nombreInstitucional);

  });

  it('should render the institutional address', () => {

    expect(getText()).toContain(
      contacto.direccion
    );

  });

  it('should render the institutional phone', () => {

    expect(getText()).toContain(
      contacto.telefono
    );

  });

  it('should render a telephone link', () => {

    const link = query<HTMLAnchorElement>(
      'a[href^="tel:"]'
    );

    expect(
      link?.getAttribute('href')
    ).toBe('tel:3127227662');

  });

  it('should render the phone without a link when invalid', () => {

    setContacto({
      telefonoEnlace: null
    });

    expect(
      query('a[href^="tel:"]')
    ).toBeNull();

    expect(getText()).toContain(
      contacto.telefono
    );

  });

  // ========================================
  // CORREOS ELECTRÓNICOS
  // ========================================

  it('should render all available email addresses', () => {

    const links = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLAnchorElement>(
      '.contacto-correo'
    );

    expect(links).toHaveLength(2);

  });

  it('should render valid mailto links', () => {

    const links = Array.from(
      (
        fixture.nativeElement as HTMLElement
      ).querySelectorAll<HTMLAnchorElement>(
        '.contacto-correo'
      )
    );

    expect(
      links.map(link => link.getAttribute('href'))
    ).toEqual([
      'mailto:contacto@example.com',
      'mailto:informacion@example.com'
    ]);

  });

  it('should hide email links when unavailable', () => {

    setContacto({
      correosElectronicos: []
    });

    expect(
      query('.contacto-correo')
    ).toBeNull();

  });

  it('should encode special characters in email links', () => {

    expect(
      component.crearEnlaceCorreo(
        'contacto+web@example.com'
      )
    ).toBe(
      'mailto:contacto%2Bweb@example.com'
    );

  });

  it('should encode query characters in email links', () => {

    expect(
      component.crearEnlaceCorreo(
        'contacto?web@example.com'
      )
    ).toBe(
      'mailto:contacto%3Fweb@example.com'
    );

  });

  // ========================================
  // HORARIO Y UBICACIÓN
  // ========================================

  it('should render the business hours', () => {

    expect(
      query('.informacion-contacto .cms-text')
        ?.textContent
    ).toContain(contacto.horarioAtencion);

  });

  it('should hide business hours when unavailable', () => {

    setContacto({
      horarioAtencion: null
    });

    expect(
      query('.informacion-contacto .cms-text')
    ).toBeNull();

  });

  it('should render the Google Maps link', () => {

    const link = query<HTMLAnchorElement>(
      'a[href^="https://www.google.com/maps/"]'
    );

    expect(
      link?.getAttribute('href')
    ).toBe(
      'https://www.google.com/maps/search/?api=1&query=5.4104944%2C-75.701819'
    );

  });

  it('should protect the external map link', () => {

    const link = query<HTMLAnchorElement>(
      'a[href^="https://www.google.com/maps/"]'
    );

    expect(link?.target).toBe('_blank');

    expect(
      link?.relList.contains('noopener')
    ).toBe(true);

    expect(
      link?.relList.contains('noreferrer')
    ).toBe(true);

  });

  it('should hide the map link when location is unavailable', () => {

    setContacto({
      ubicacion: null
    });

    expect(
      query('a[href^="https://www.google.com/maps/"]')
    ).toBeNull();

  });

  // ========================================
  // REDES SOCIALES
  // ========================================

  it('should render the shared social networks component', () => {

    expect(
      query('app-redes-sociales')
    ).not.toBeNull();

  });

  it('should render the available social network links', () => {

    const links = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll(
      'app-redes-sociales .red-social'
    );

    expect(links).toHaveLength(2);

  });

  it('should use the contacto social networks variant', () => {

    expect(
      query('app-redes-sociales .redes-sociales')
    ).not.toBeNull();

    expect(
      query('.redes-sociales--footer')
    ).toBeNull();

  });

  it('should hide social networks when unavailable', () => {

    setContacto({
      redesSociales: []
    });

    expect(
      query('app-redes-sociales')
    ).toBeNull();

  });

  // ========================================
  // ESTADOS DE CONTENTFUL
  // ========================================

  it('should render the loading state', () => {

    setState({
      status: 'loading'
    });

    expect(
      query('.contacto-estado')?.textContent
    ).toContain(
      'Cargando información de contacto'
    );

    expect(
      query('.contacto-nombre')
    ).toBeNull();

  });

  it('should render the empty state', () => {

    setState({
      status: 'empty'
    });

    expect(
      query('.contacto-estado')?.textContent
    ).toContain(
      'aún no está disponible'
    );

    expect(
      query('app-redes-sociales')
    ).toBeNull();

  });

  it('should render the error state', () => {

    setState({
      status: 'error',
      message: 'Error de prueba de Contentful.'
    });

    expect(
      query('.contacto-estado--error')?.textContent
    ).toContain(
      'Error de prueba de Contentful.'
    );

    expect(
      query('.contacto-nombre')
    ).toBeNull();

  });

  it('should not render contact data when success contains null', () => {

    setState({
      status: 'success',
      data: null
    });

    expect(
      query('.contacto-nombre')
    ).toBeNull();

    expect(
      query('app-redes-sociales')
    ).toBeNull();

  });

  it('should update institutional information when data changes', () => {

    setContacto({
      nombreInstitucional: 'Institución actualizada'
    });

    expect(
      query('.contacto-nombre')?.textContent
    ).toContain('Institución actualizada');

  });

  // ========================================
  // INDEPENDENCIA DEL FORMULARIO
  // ========================================

  it('should preserve the contact form', () => {

    expect(
      query('form')
    ).not.toBeNull();

    expect(
      component.contactoForm
    ).toBeTruthy();

  });

  it('should preserve the form while loading contact information', () => {

    setState({
      status: 'loading'
    });

    expect(
      query('form')
    ).not.toBeNull();

  });

  it('should preserve the form when Contentful fails', () => {

    setState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(
      query('form')
    ).not.toBeNull();

  });

  it('should preserve the form when contact information is empty', () => {

    setState({
      status: 'empty'
    });

    expect(
      query('form')
    ).not.toBeNull();

  });

  it('should preserve entered form values when contact information changes', () => {

    component.contactoForm.patchValue({
      nombre: 'Juan Pérez',
      mensaje: 'Solicitud de información'
    });

    setState({
      status: 'error',
      message: 'Error de prueba.'
    });

    expect(
      component.contactoForm.get('nombre')?.value
    ).toBe('Juan Pérez');

    expect(
      component.contactoForm.get('mensaje')?.value
    ).toBe('Solicitud de información');

  });

});