import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { By } from '@angular/platform-browser';

import {
  MatTooltip
} from '@angular/material/tooltip';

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
  Consejerias
} from './consejerias';

import {
  ConsejeriasService
} from './services/consejerias.service';

import {
  Consejeria
} from './models/consejeria.model';

import {
  RequestState
} from '../shared/models/request-state.model';

describe('Consejerias', () => {

  let component: Consejerias;

  let fixture: ComponentFixture<Consejerias>;

  let state$: BehaviorSubject<
    RequestState<readonly Consejeria[]>
  >;

  const getConsejeriasMock = vi.fn();

  const consejerias: readonly Consejeria[] = [
    {
      id: 'consejeria-1',

      nombre: 'Consejería de Comunicaciones',

      descripcion:
        'Descripción de comunicaciones.\n\nSegundo párrafo.',

      imagen: {
        id: 'imagen-1',

        url:
          'https://images.ctfassets.net/space/comunicaciones.png',

        titulo: 'Comunicaciones',

        descripcion: '',

        contentType: 'image/png',

        ancho: 2400,

        alto: 1800
      }
    },
    {
      id: 'consejeria-2',

      nombre: 'Consejería de Educación',

      descripcion: 'Descripción de educación.',

      imagen: {
        id: 'imagen-2',

        url:
          'https://images.ctfassets.net/space/educacion.png',

        titulo: 'Educación',

        descripcion: '',

        contentType: 'image/png',

        ancho: 2400,

        alto: 1800
      }
    },
    {
      id: 'consejeria-3',

      nombre: 'Consejería de Salud',

      descripcion: 'Descripción de salud.',

      imagen: {
        id: 'imagen-3',

        url:
          'https://images.ctfassets.net/space/salud.png',

        titulo: 'Salud',

        descripcion: '',

        contentType: 'image/png',

        ancho: 2400,

        alto: 1800
      }
    }
  ];

  const root = (): HTMLElement =>
    fixture.nativeElement as HTMLElement;

  beforeEach(async () => {

    state$ = new BehaviorSubject<
      RequestState<readonly Consejeria[]>
    >({
      status: 'success',

      data: consejerias
    });

    getConsejeriasMock.mockReset();

    getConsejeriasMock.mockReturnValue(
      state$.asObservable()
    );

    await TestBed.configureTestingModule({
      imports: [Consejerias]
    })
      .overrideProvider(
        ConsejeriasService,
        {
          useValue: {
            getConsejerias: getConsejeriasMock
          }
        }
      )
      .compileComponents();

    fixture = TestBed.createComponent(
      Consejerias
    );

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should request consejerias once', () => {

    expect(getConsejeriasMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render all published images', () => {

    const images = root().querySelectorAll(
      '.consejeria-image'
    );

    expect(images).toHaveLength(3);
  });

  it('should not render visible headings', () => {

    expect(
      root().querySelector(
        'h1, h2, h3, h4, h5, h6'
      )
    ).toBeNull();
  });

  it('should not render Bootstrap cards', () => {

    expect(
      root().querySelector('.card')
    ).toBeNull();
  });

  it('should not display names or descriptions as page text', () => {

    const content = root().textContent ?? '';

    for (const consejeria of consejerias) {

      expect(content)
        .not.toContain(consejeria.nombre);

      expect(content)
        .not.toContain(consejeria.descripcion);
    }
  });

  it('should use original image URLs', () => {

    const images = root().querySelectorAll<
      HTMLImageElement
    >('.consejeria-image');

    images.forEach((image, index) => {

      expect(image.getAttribute('src'))
        .toBe(consejerias[index].imagen?.url);

      expect(image.getAttribute('src'))
        .not.toContain('?');
    });
  });

  it('should preserve original image dimensions', () => {

    const image = root().querySelector(
      '.consejeria-image'
    );

    expect(image?.getAttribute('width'))
      .toBe('2400');

    expect(image?.getAttribute('height'))
      .toBe('1800');
  });

  it('should load the first two images eagerly', () => {

    const images = root().querySelectorAll(
      '.consejeria-image'
    );

    expect(images[0].getAttribute('loading'))
      .toBe('eager');

    expect(images[1].getAttribute('loading'))
      .toBe('eager');
  });

  it('should lazy load subsequent images', () => {

    const images = root().querySelectorAll(
      '.consejeria-image'
    );

    expect(images[2].getAttribute('loading'))
      .toBe('lazy');
  });

  it('should provide accessible image names', () => {

    const image = root().querySelector(
      '.consejeria-image'
    );

    const trigger = root().querySelector(
      '.consejeria-image-trigger'
    );

    expect(image?.getAttribute('alt'))
      .toBe(consejerias[0].nombre);

    expect(trigger?.getAttribute('aria-label'))
      .toBe(consejerias[0].nombre);
  });

  it('should not create links to external images', () => {

    expect(
      root().querySelector('a[target="_blank"]')
    ).toBeNull();

    expect(
      root().querySelector('a')
    ).toBeNull();
  });

  it('should assign descriptions to tooltips', () => {

    const elements = fixture.debugElement.queryAll(
      By.directive(MatTooltip)
    );

    expect(elements).toHaveLength(3);

    elements.forEach((element, index) => {

      const tooltip = element.injector.get(
        MatTooltip
      );

      expect(tooltip.message)
        .toBe(consejerias[index].descripcion);
    });
  });

  it('should use the custom tooltip class', () => {

    const element = fixture.debugElement.query(
      By.directive(MatTooltip)
    );

    const tooltip = element.injector.get(
      MatTooltip
    );

    expect(tooltip.tooltipClass)
      .toBe('consejeria-tooltip');
  });

  it('should toggle the tooltip when clicked', () => {

    const element = fixture.debugElement.query(
      By.directive(MatTooltip)
    );

    const tooltip = element.injector.get(
      MatTooltip
    );

    const toggleSpy = vi.spyOn(
      tooltip,
      'toggle'
    ).mockImplementation(() => {});

    element.nativeElement.click();

    expect(toggleSpy)
      .toHaveBeenCalledTimes(1);

    expect(getConsejeriasMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should hide the tooltip when Escape is pressed', () => {

    const element = fixture.debugElement.query(
      By.directive(MatTooltip)
    );

    const tooltip = element.injector.get(
      MatTooltip
    );

    const hideSpy = vi.spyOn(
      tooltip,
      'hide'
    );

    element.triggerEventHandler(
      'keydown.escape',
      new KeyboardEvent('keydown', {
        key: 'Escape'
      })
    );

    expect(hideSpy)
      .toHaveBeenCalledWith(0);
  });

  it('should hide the previous tooltip when another is selected', () => {

    const elements = fixture.debugElement.queryAll(
      By.directive(MatTooltip)
    );

    const first = elements[0].injector.get(
      MatTooltip
    );

    const second = elements[1].injector.get(
      MatTooltip
    );

    vi.spyOn(first, 'toggle')
      .mockImplementation(() => {});

    vi.spyOn(second, 'toggle')
      .mockImplementation(() => {});

    const hideSpy = vi.spyOn(first, 'hide');

    component.toggleTooltip(first);

    component.toggleTooltip(second);

    expect(hideSpy)
      .toHaveBeenCalledWith(0);
  });

  it('should render the loading state', () => {

    state$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    expect(root().textContent)
      .toContain('Cargando consejerías');

    expect(
      root().querySelector('.spinner-border')
    ).not.toBeNull();

    expect(
      root().querySelector('.consejeria-image')
    ).toBeNull();
  });

  it('should render the empty state', () => {

    state$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(root().textContent)
      .toContain(
        'Actualmente no hay consejerías publicadas.'
      );
  });

  it('should render the error state', () => {

    state$.next({
      status: 'error',

      message: 'Error de prueba.'
    });

    fixture.detectChanges();

    const alert = root().querySelector(
      '[role="alert"]'
    );

    expect(alert?.textContent)
      .toContain('Error de prueba.');
  });

  it('should retry after a request error', () => {

    state$.next({
      status: 'error',

      message: 'Error de prueba.'
    });

    fixture.detectChanges();

    const button = root().querySelector<
      HTMLButtonElement
    >('.cms-retry');

    button?.click();

    expect(getConsejeriasMock)
      .toHaveBeenCalledTimes(2);
  });

  it('should handle missing images', () => {

    state$.next({
      status: 'success',

      data: [
        {
          ...consejerias[0],

          imagen: null
        }
      ]
    });

    fixture.detectChanges();

    expect(
      root().querySelector('.consejeria-image')
    ).toBeNull();

    expect(root().textContent)
      .toContain('Imagen no disponible.');
  });

  it('should handle image loading errors', () => {

    const image = root().querySelector(
      '.consejeria-image'
    );

    image?.dispatchEvent(
      new Event('error')
    );

    fixture.detectChanges();

    expect(
      root().querySelector(
        '.consejeria-unavailable'
      )
    ).not.toBeNull();

    expect(
      root().querySelectorAll('.consejeria-image')
    ).toHaveLength(2);
  });

  it('should clear image errors when retrying', () => {

    const url = consejerias[0].imagen!.url;

    component.onImageError(url);

    expect(
      component.hasImageError(url)
    ).toBe(true);

    component.retryConsejerias();

    fixture.detectChanges();

    expect(
      component.hasImageError(url)
    ).toBe(false);

    expect(
      root().querySelectorAll('.consejeria-image')
    ).toHaveLength(3);
  });

});