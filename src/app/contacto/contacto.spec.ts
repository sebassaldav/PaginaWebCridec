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
  BehaviorSubject
} from 'rxjs';

import {
  Contacto
} from './contacto';

import {
  InformacionContactoService
} from '../shared/services/informacion-contacto.service';

import {
  InformacionContacto
} from '../shared/models/informacion-contacto.model';

import {
  RequestState
} from '../shared/models/request-state.model';

import {
  RecaptchaService
} from './services/recaptcha.service';

import {
  EmailjsService
} from '../core/emailjs/emailjs.service';

describe('Contacto', () => {

  let fixture: ComponentFixture<Contacto>;

  let component: Contacto;

  let state$: BehaviorSubject<
    RequestState<InformacionContacto | null>
  >;

  const getContactoMock = vi.fn();

  const renderCaptchaMock = vi.fn();

  const enviarMock = vi.fn();

  const contacto: InformacionContacto = {

    id: 'contacto-1',

    nombreInstitucional:
      'Consejo Regional Indígena de Caldas',

    direccion:
      'Vía Riosucio - Bonafont, vereda El Edén',

    telefono: '312 722 7662',

    telefonoEnlace: '3127227662',

    correosElectronicos: [
      'cridec@example.com',
      'comunicaciones@example.com'
    ],

    horarioAtencion:
      'Lunes a viernes\n8:00 a. m. - 5:00 p. m.',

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
        url: 'https://www.instagram.com/cridec_caldas',
        icono: 'bi-instagram'
      }
    ]

  };

  beforeEach(async () => {

    vi.resetAllMocks();

    state$ = new BehaviorSubject<
      RequestState<InformacionContacto | null>
    >({
      status: 'loading'
    });

    getContactoMock.mockReturnValue(
      state$.asObservable()
    );

    renderCaptchaMock.mockResolvedValue(0);

    await TestBed.configureTestingModule({

      imports: [Contacto]

    }).compileComponents();

    TestBed.overrideProvider(
      InformacionContactoService,
      {
        useValue: {
          getInformacionContacto: getContactoMock
        }
      }
    );

    TestBed.overrideProvider(
      RecaptchaService,
      {
        useValue: {
          renderizar: renderCaptchaMock,
          restablecer: vi.fn(),
          obtenerRespuesta: vi.fn()
        }
      }
    );

    TestBed.overrideProvider(
      EmailjsService,
      {
        useValue: {
          enviarSolicitud: enviarMock
        }
      }
    );

    fixture = TestBed.createComponent(Contacto);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();

  });

  function mostrarContacto(
    overrides: Partial<InformacionContacto> = {}
  ): void {

    state$.next({

      status: 'success',

      data: {
        ...contacto,
        ...overrides
      }

    });

    fixture.detectChanges();

  }

  it('should create the component', () => {

    expect(component).toBeTruthy();

  });

  it('should render the page title', () => {

    expect(
      fixture.nativeElement.querySelector('h1')
        ?.textContent
    ).toContain('Contáctanos');

  });

  it('should render the institutional information section', () => {

    expect(
      fixture.nativeElement.querySelector(
        '.informacion-contacto'
      )
    ).toBeTruthy();

  });

  it('should render the contact form component', () => {

    expect(
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      )
    ).toBeTruthy();

  });

  it('should request contact information once', () => {

    expect(getContactoMock).toHaveBeenCalledTimes(1);

  });

  it('should not repeat requests during change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getContactoMock).toHaveBeenCalledTimes(1);

  });

  it('should display the loading state', () => {

    expect(
      fixture.nativeElement.textContent
    ).toContain('Cargando información de contacto');

  });

  it('should display the institutional name', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.querySelector(
        '.contacto-nombre'
      )?.textContent
    ).toContain(contacto.nombreInstitucional);

  });

  it('should display the institutional address', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.textContent
    ).toContain(contacto.direccion);

  });

  it('should display the institutional phone number', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.textContent
    ).toContain(contacto.telefono);

  });

  it('should render a telephone link', () => {

    mostrarContacto();

    const link = fixture.nativeElement.querySelector(
      'a[href^="tel:"]'
    ) as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe(
      'tel:3127227662'
    );

  });

  it('should display plain phone text when no link exists', () => {

    mostrarContacto({
      telefonoEnlace: null
    });

    expect(
      fixture.nativeElement.querySelector(
        'a[href^="tel:"]'
      )
    ).toBeNull();

    expect(
      fixture.nativeElement.textContent
    ).toContain(contacto.telefono);

  });

  it('should display all institutional email addresses', () => {

    mostrarContacto();

    const links = fixture.nativeElement.querySelectorAll(
      '.contacto-correo'
    );

    expect(links.length).toBe(2);

  });

  it('should generate mailto links', () => {

    mostrarContacto();

    const link = fixture.nativeElement.querySelector(
      '.contacto-correo'
    ) as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe(
      'mailto:cridec@example.com'
    );

  });

  it('should encode special characters in email links', () => {

    expect(
      component.crearEnlaceCorreo(
        'usuario+contacto@example.com'
      )
    ).toBe(
      'mailto:usuario%2Bcontacto@example.com'
    );

  });

  it('should omit the email section when no emails exist', () => {

    mostrarContacto({
      correosElectronicos: []
    });

    expect(
      fixture.nativeElement.querySelector(
        '.contacto-correo'
      )
    ).toBeNull();

  });

  it('should display opening hours', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.textContent
    ).toContain('Lunes a viernes');

  });

  it('should omit missing opening hours', () => {

    mostrarContacto({
      horarioAtencion: null
    });

    expect(
      fixture.nativeElement.textContent
    ).not.toContain('Horario de atención');

  });

  it('should render a Google Maps link', () => {

    mostrarContacto();

    const link = fixture.nativeElement.querySelector(
      'a[href^="https://www.google.com/maps/"]'
    ) as HTMLAnchorElement;

    expect(link).toBeTruthy();

    expect(link.getAttribute('href')).toContain(
      '5.4104944%2C-75.701819'
    );

  });

  it('should safely open Google Maps in a new tab', () => {

    mostrarContacto();

    const link = fixture.nativeElement.querySelector(
      'a[href^="https://www.google.com/maps/"]'
    ) as HTMLAnchorElement;

    expect(link.target).toBe('_blank');

    expect(link.rel).toContain('noopener');

    expect(link.rel).toContain('noreferrer');

  });

  it('should omit Google Maps when location is unavailable', () => {

    mostrarContacto({
      ubicacion: null
    });

    expect(
      fixture.nativeElement.querySelector(
        'a[href^="https://www.google.com/maps/"]'
      )
    ).toBeNull();

  });

  it('should render the shared social networks component', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.querySelector(
        'app-redes-sociales'
      )
    ).toBeTruthy();

  });

  it('should render the configured social network links', () => {

    mostrarContacto();

    expect(
      fixture.nativeElement.querySelectorAll(
        '.red-social'
      ).length
    ).toBe(2);

  });

  it('should omit social networks when none are configured', () => {

    mostrarContacto({
      redesSociales: []
    });

    expect(
      fixture.nativeElement.querySelector(
        'app-redes-sociales'
      )
    ).toBeNull();

  });

  it('should display the empty state', () => {

    state$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent
    ).toContain(
      'aún no está disponible'
    );

  });

  it('should display the controlled error state', () => {

    state$.next({

      status: 'error',

      message: 'Servicio temporalmente no disponible.'

    });

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '.contacto-estado--error'
      )?.textContent
    ).toContain(
      'Servicio temporalmente no disponible.'
    );

  });

  it('should keep the form available while loading', () => {

    expect(
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      )
    ).toBeTruthy();

  });

  it('should keep the form available when content is empty', () => {

    state$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      )
    ).toBeTruthy();

  });

  it('should keep the form available when Contentful fails', () => {

    state$.next({

      status: 'error',

      message: 'Contentful unavailable'

    });

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      )
    ).toBeTruthy();

  });

  it('should not send emails during initialization', () => {

    expect(enviarMock).not.toHaveBeenCalled();

  });

  it('should not recreate the form when contact information changes', () => {

    const formularioInicial =
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      );

    mostrarContacto();

    expect(
      fixture.nativeElement.querySelector(
        'app-formulario-contacto'
      )
    ).toBe(formularioInicial);

    expect(renderCaptchaMock).toHaveBeenCalledTimes(1);

  });

});