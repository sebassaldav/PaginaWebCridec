import { ComponentFixture, TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BehaviorSubject, of } from 'rxjs';

import { Institucional } from './institucional';

import { InstitucionalService } from './services/institucional.service';

import { MisionVision } from './models/mision-vision.model';

import { RequestState } from '../shared/models/request-state.model';

import type { Historia } from './models/historia.model';

import type { MediaAsset } from '../shared/models/media-asset.model';
import type { Principio } from './models/principio.model';

describe('Institucional', () => {
  let component: Institucional;

  let fixture: ComponentFixture<Institucional>;

  let state$: BehaviorSubject<RequestState<readonly MisionVision[]>>;

  const getMisionVisionMock = vi.fn();
  const getHistoriaMock = vi.fn();
  const getPrincipiosMock = vi.fn();

  let historiaState$: BehaviorSubject<RequestState<Historia | null>>;

  const historiaImages: readonly MediaAsset[] = Array.from({ length: 10 }, (_, index) => ({
    id: `imagen-${index + 1}`,

    url: `https://images.ctfassets.net/space/historia-${index + 1}.jpg`,

    titulo: `Fotografía ${index + 1}`,

    descripcion: `Fotografía histórica ${index + 1}`,

    contentType: 'image/jpeg',

    ancho: 1200,

    alto: 800,
  }));

  let principiosState$: BehaviorSubject<RequestState<readonly Principio[]>>;

  const principiosMock: readonly Principio[] = [
    'Unidad',
    'Territorio',
    'Cultura',
    'Autonomía',
    'Espiritualidad',
  ].map((nombre, index) => ({
    id: `principio-${index + 1}`,

    nombre,

    contenido: `Contenido del principio ${nombre}.`,

    orden: index + 1,

    imagen: {
      id: `imagen-principio-${index + 1}`,

      url: `https://images.ctfassets.net/space/principio-${index + 1}.jpg`,

      titulo: nombre,

      descripcion: `Fotografía de ${nombre}`,

      contentType: 'image/jpeg',

      ancho: 1600,

      alto: 1200,
    },
  }));

  const mockContent: readonly MisionVision[] = [
    {
      id: 'mision-001',
      tipo: 'Misión',
      contenido: 'Contenido de la misión.',
      orden: 1,
    },
    {
      id: 'vision-001',
      tipo: 'Visión',
      contenido: 'Contenido de la visión.',
      orden: 2,
    },
  ];

  beforeEach(async () => {
    getMisionVisionMock.mockReset();
    getHistoriaMock.mockReset();
    getPrincipiosMock.mockReset();

    principiosState$ = new BehaviorSubject<RequestState<readonly Principio[]>>({
      status: 'success',
      data: principiosMock,
    });

    getPrincipiosMock.mockReturnValue(principiosState$.asObservable());

    historiaState$ = new BehaviorSubject<RequestState<Historia | null>>({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido: 'Historia del CRIDEC.',
        imagenes: [],
      },
    });

    getHistoriaMock.mockReturnValue(historiaState$.asObservable());

    state$ = new BehaviorSubject<RequestState<readonly MisionVision[]>>({
      status: 'success',
      data: mockContent,
    });

    getMisionVisionMock.mockReturnValue(state$.asObservable());

    await TestBed.configureTestingModule({
      imports: [Institucional],
      providers: [
        {
          provide: InstitucionalService,
          useValue: {
            getMisionVision: getMisionVisionMock,
            getHistoria: getHistoriaMock,
            getPrincipios: getPrincipiosMock,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Institucional);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function getButtons(): HTMLButtonElement[] {
    return Array.from(
      root().querySelectorAll<HTMLButtonElement>('#accordion-mision-vision .accordion-button'),
    );
  }

  function getPanel(id: string): HTMLElement {
    return root().querySelector<HTMLElement>(`#mv-panel-${id}`)!;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request institutional content only once', () => {
    fixture.detectChanges();

    fixture.detectChanges();

    expect(getMisionVisionMock).toHaveBeenCalledTimes(1);
  });

  it('should render the content received from the service', () => {
    const buttons = getButtons();

    expect(buttons.length).toBe(2);

    expect(buttons[0].textContent?.trim()).toBe('Misión');

    expect(buttons[1].textContent?.trim()).toBe('Visión');

    expect(getPanel('mision-001').textContent).toContain('Contenido de la misión.');

    expect(getPanel('vision-001').textContent).toContain('Contenido de la visión.');
  });

  it('should expand the first panel by default', () => {
    expect(getPanel('mision-001').classList.contains('show')).toBe(true);

    expect(getPanel('vision-001').classList.contains('show')).toBe(false);
  });

  it('should expand vision and collapse mission', () => {
    getButtons()[1].click();

    fixture.detectChanges();

    expect(getPanel('mision-001').classList.contains('show')).toBe(false);

    expect(getPanel('vision-001').classList.contains('show')).toBe(true);
  });

  it('should collapse an already expanded panel', () => {
    getButtons()[0].click();

    fixture.detectChanges();

    expect(getPanel('mision-001').classList.contains('show')).toBe(false);

    expect(getPanel('vision-001').classList.contains('show')).toBe(false);
  });

  it('should reopen a previously collapsed panel', () => {
    getButtons()[0].click();

    fixture.detectChanges();

    getButtons()[0].click();

    fixture.detectChanges();

    expect(getPanel('mision-001').classList.contains('show')).toBe(true);
  });

  it('should generate unique accordion identifiers', () => {
    const elements = Array.from(root().querySelectorAll('#accordion-mision-vision [id]'));

    const ids = elements.map((element) => element.id);

    expect(ids.length).toBe(4);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should update accessibility attributes', () => {
    const buttons = getButtons();

    expect(buttons[0].getAttribute('aria-expanded')).toBe('true');

    expect(buttons[1].getAttribute('aria-expanded')).toBe('false');

    buttons[1].click();

    fixture.detectChanges();

    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');

    expect(buttons[1].getAttribute('aria-expanded')).toBe('true');

    expect(buttons[1].getAttribute('aria-controls')).toBe('mv-panel-vision-001');

    expect(getPanel('vision-001').getAttribute('aria-labelledby')).toBe('mv-heading-vision-001');
  });

  it('should display the loading state', () => {
    state$.next({
      status: 'loading',
    });

    fixture.detectChanges();

    expect(root().querySelector('.spinner-border')).not.toBeNull();

    expect(root().textContent).toContain('Cargando información institucional');

    expect(getButtons().length).toBe(0);
  });

  it('should display the empty state', () => {
    state$.next({
      status: 'empty',
    });

    fixture.detectChanges();

    expect(root().textContent).toContain('No hay información institucional');

    expect(getButtons().length).toBe(0);
  });

  it('should display a controlled error message', () => {
    state$.next({
      status: 'error',
      message: 'El servicio de contenidos no está disponible.',
    });

    fixture.detectChanges();

    expect(root().textContent).toContain('El servicio de contenidos no está disponible.');

    expect(root().querySelector('.cms-retry-button')).not.toBeNull();
  });

  it('should retry a failed request', () => {
    state$.next({
      status: 'error',
      message: 'Error temporal.',
    });

    fixture.detectChanges();

    getMisionVisionMock.mockReturnValue(
      of({
        status: 'success',
        data: mockContent,
      }),
    );

    const retryButton = root().querySelector<HTMLButtonElement>('.cms-retry-button')!;

    retryButton.click();

    fixture.detectChanges();

    expect(getMisionVisionMock).toHaveBeenCalledTimes(2);

    expect(getButtons().length).toBe(2);

    expect(getPanel('mision-001').classList.contains('show')).toBe(true);
  });

  it('should not request content when toggling panels', () => {
    getButtons()[1].click();

    fixture.detectChanges();

    getButtons()[0].click();

    fixture.detectChanges();

    expect(getMisionVisionMock).toHaveBeenCalledTimes(1);
  });

  it('should render plain text without interpreting HTML', () => {
    const contenido = '<strong>Texto de prueba</strong>';

    state$.next({
      status: 'success',
      data: [
        {
          ...mockContent[0],
          contenido,
        },
      ],
    });

    fixture.detectChanges();

    const panel = getPanel('mision-001');

    expect(panel.textContent).toContain(contenido);

    expect(panel.querySelector('strong')).toBeNull();
  });

  it('should render content arriving asynchronously', async () => {
    state$.next({
      status: 'loading',
    });

    fixture.detectChanges();

    expect(getButtons().length).toBe(0);

    await Promise.resolve();

    state$.next({
      status: 'success',
      data: mockContent,
    });

    fixture.detectChanges();

    expect(getButtons().length).toBe(2);

    expect(getPanel('mision-001').classList.contains('show')).toBe(true);
  });

  it('should request historia only once', () => {
    fixture.detectChanges();
    fixture.detectChanges();

    expect(getHistoriaMock).toHaveBeenCalledTimes(1);
  });

  it('should render historia content', () => {
    expect(root().querySelector('.historia-text')?.textContent).toContain('Historia del CRIDEC.');
  });

  it('should render historia without image columns', () => {
    expect(root().querySelectorAll('.historia-gallery').length).toBe(0);

    expect(
      root().querySelector('.historia-layout')?.classList.contains('historia-with-images'),
    ).toBe(false);
  });

  it('should distribute ten images into two groups', () => {
    historiaState$.next({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido: 'Historia del CRIDEC.',
        imagenes: historiaImages,
      },
    });

    fixture.detectChanges();

    expect(root().querySelectorAll('.historia-gallery-left img').length).toBe(5);

    expect(root().querySelectorAll('.historia-gallery-right img').length).toBe(5);
  });

  it('should distribute an odd number of images', () => {
    const imagenes = historiaImages.slice(0, 9);

    expect(component.getLeftImages(imagenes).length).toBe(5);

    expect(component.getRightImages(imagenes).length).toBe(4);
  });

  it('should preserve the Contentful image order', () => {
    expect(component.getLeftImages(historiaImages).map((imagen) => imagen.id)).toEqual([
      'imagen-1',
      'imagen-2',
      'imagen-3',
      'imagen-4',
      'imagen-5',
    ]);

    expect(component.getRightImages(historiaImages).map((imagen) => imagen.id)).toEqual([
      'imagen-6',
      'imagen-7',
      'imagen-8',
      'imagen-9',
      'imagen-10',
    ]);
  });

  it('should open the original image in a new tab', () => {
    historiaState$.next({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido: 'Historia del CRIDEC.',
        imagenes: historiaImages,
      },
    });

    fixture.detectChanges();

    const link = root().querySelector<HTMLAnchorElement>('.historia-image-link')!;

    expect(link.getAttribute('href')).toBe(historiaImages[0].url);

    expect(link.getAttribute('target')).toBe('_blank');

    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should generate optimized image thumbnails', () => {
    const url = new URL(component.getThumbnailUrl(historiaImages[0]));

    expect(url.searchParams.get('w')).toBe('480');
    expect(url.searchParams.get('q')).toBe('85');
    expect(url.searchParams.get('fm')).toBe('webp');
  });

  it('should render accessible lazy-loaded images', () => {
    historiaState$.next({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido: 'Historia del CRIDEC.',
        imagenes: historiaImages,
      },
    });

    fixture.detectChanges();

    const image = root().querySelector<HTMLImageElement>('.historia-image')!;

    expect(image.getAttribute('loading')).toBe('lazy');

    expect(image.getAttribute('decoding')).toBe('async');

    expect(image.getAttribute('alt')).toBe(historiaImages[0].descripcion);
  });

  it('should display a fallback when a thumbnail fails', () => {
    historiaState$.next({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido: 'Historia del CRIDEC.',
        imagenes: historiaImages,
      },
    });

    fixture.detectChanges();

    const image = root().querySelector<HTMLImageElement>('.historia-image')!;

    image.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(root().querySelector('.historia-image-placeholder')).not.toBeNull();

    expect(root().querySelector('.historia-image-link')).not.toBeNull();
  });

  it('should display the historia loading state', () => {
    historiaState$.next({
      status: 'loading',
    });

    fixture.detectChanges();

    expect(root().querySelector('.historia-section')?.textContent).toContain(
      'Cargando historia del CRIDEC',
    );
  });

  it('should display the historia empty state', () => {
    historiaState$.next({
      status: 'empty',
    });

    fixture.detectChanges();

    expect(root().querySelector('.historia-section')?.textContent).toContain(
      'Actualmente no hay información',
    );
  });

  it('should display historia errors independently', () => {
    historiaState$.next({
      status: 'error',
      message: 'Error al consultar historia.',
    });

    fixture.detectChanges();

    expect(root().querySelector('.historia-section')?.textContent).toContain(
      'Error al consultar historia.',
    );

    expect(getButtons().length).toBe(2);
  });

  it('should retry historia without requesting mission again', () => {
    historiaState$.next({
      status: 'error',
      message: 'Error temporal.',
    });

    fixture.detectChanges();

    getHistoriaMock.mockReturnValue(
      of({
        status: 'success',
        data: {
          id: 'historia-001',
          contenido: 'Historia recuperada.',
          imagenes: [],
        },
      }),
    );

    const button = root().querySelector<HTMLButtonElement>('.historia-section .cms-retry-button')!;

    button.click();

    fixture.detectChanges();

    expect(getHistoriaMock).toHaveBeenCalledTimes(2);

    expect(getMisionVisionMock).toHaveBeenCalledTimes(1);

    expect(root().querySelector('.historia-text')?.textContent).toContain('Historia recuperada.');
  });

  it('should render historia without interpreting HTML', () => {
    const contenido = '<strong>Historia</strong>';

    historiaState$.next({
      status: 'success',
      data: {
        id: 'historia-001',
        contenido,
        imagenes: [],
      },
    });

    fixture.detectChanges();

    const text = root().querySelector('.historia-text')!;

    expect(text.textContent).toContain(contenido);

    expect(text.querySelector('strong')).toBeNull();
  });

  it('should request principios only once', () => {
  fixture.detectChanges();
  fixture.detectChanges();

  expect(getPrincipiosMock).toHaveBeenCalledTimes(1);
});

it('should render five principios', () => {
  expect(
    root().querySelectorAll('.principio-item').length,
  ).toBe(5);
});

it('should render principio names in order', () => {
  const titles = Array.from(
    root().querySelectorAll('.principio-title'),
  ).map((element) => element.textContent?.trim());

  expect(titles).toEqual([
    'Unidad',
    'Territorio',
    'Cultura',
    'Autonomía',
    'Espiritualidad',
  ]);
});

it('should alternate principio image positions', () => {
  const items = Array.from(
    root().querySelectorAll('.principio-item'),
  );

  expect(
    items.map((item) =>
      item.classList.contains('principio-reverse'),
    ),
  ).toEqual([
    false,
    true,
    false,
    true,
    false,
  ]);
});

it('should support additional principios dynamically', () => {
  principiosState$.next({
    status: 'success',
    data: [
      ...principiosMock,
      {
        id: 'principio-6',
        nombre: 'Nuevo principio',
        contenido: 'Nuevo contenido.',
        orden: 6,
        imagen: null,
      },
    ],
  });

  fixture.detectChanges();

  const items = root().querySelectorAll(
    '.principio-item',
  );

  expect(items.length).toBe(6);

  expect(
    items[5].classList.contains('principio-reverse'),
  ).toBe(true);
});

it('should render principio descriptions', () => {
  expect(
    root().querySelector('.principio-text')?.textContent,
  ).toContain('Contenido del principio Unidad.');
});

it('should open original principio images in a new tab', () => {
  const link = root().querySelector<HTMLAnchorElement>(
    '.principio-image-link',
  )!;

  expect(link.getAttribute('href'))
    .toBe(principiosMock[0].imagen?.url);

  expect(link.getAttribute('target'))
    .toBe('_blank');

  expect(link.getAttribute('rel'))
    .toBe('noopener noreferrer');
});

it('should optimize principio image URLs', () => {
  const url = new URL(
    component.getPrincipioImageUrl(
      principiosMock[0].imagen!,
    ),
  );

  expect(url.searchParams.get('w')).toBe('800');
  expect(url.searchParams.get('q')).toBe('85');
  expect(url.searchParams.get('fm')).toBe('webp');
});

it('should render accessible lazy-loaded principio images', () => {
  const image = root().querySelector<HTMLImageElement>(
    '.principio-image',
  )!;

  expect(image.getAttribute('loading')).toBe('lazy');

  expect(image.getAttribute('decoding')).toBe('async');

  expect(image.getAttribute('alt'))
    .toBe('Fotografía de Unidad');
});

it('should render principio content without an image', () => {
  principiosState$.next({
    status: 'success',
    data: [
      {
        ...principiosMock[0],
        imagen: null,
      },
    ],
  });

  fixture.detectChanges();

  expect(
    root().querySelector(
      '.principio-without-image',
    ),
  ).not.toBeNull();

  expect(
    root().querySelector('.principio-image'),
  ).toBeNull();

  expect(
    root().querySelector('.principio-text')?.textContent,
  ).toContain('Contenido del principio Unidad.');
});

it('should preserve the original link when a thumbnail fails', () => {
  const image = root().querySelector<HTMLImageElement>(
    '.principio-image',
  )!;

  image.dispatchEvent(new Event('error'));

  fixture.detectChanges();

  expect(
    root().querySelector(
      '.principio-image-placeholder',
    ),
  ).not.toBeNull();

  const link = root().querySelector<HTMLAnchorElement>(
    '.principio-image-link',
  )!;

  expect(link.getAttribute('href'))
    .toBe(principiosMock[0].imagen?.url);
});

it('should display the principios loading state', () => {
  principiosState$.next({
    status: 'loading',
  });

  fixture.detectChanges();

  expect(
    root().querySelector('.principios-section')?.textContent,
  ).toContain('Cargando principios del CRIDEC');
});

it('should display the principios empty state', () => {
  principiosState$.next({
    status: 'empty',
  });

  fixture.detectChanges();

  expect(
    root().querySelector('.principios-section')?.textContent,
  ).toContain('Actualmente no hay principios publicados');
});

it('should display principios errors independently', () => {
  principiosState$.next({
    status: 'error',
    message: 'Error al consultar principios.',
  });

  fixture.detectChanges();

  expect(
    root().querySelector(
      '.principios-section [role="alert"]',
    )?.textContent,
  ).toContain('Error al consultar principios.');

  expect(
    root().querySelector('.historia-text'),
  ).not.toBeNull();

  expect(
    root().querySelector('#accordion-mision-vision'),
  ).not.toBeNull();
});

it('should retry principios without reloading other sections', () => {
  principiosState$.next({
    status: 'error',
    message: 'Error temporal.',
  });

  fixture.detectChanges();

  getPrincipiosMock.mockReturnValue(
    of({
      status: 'success',
      data: principiosMock,
    }),
  );

  const button = root().querySelector<HTMLButtonElement>(
    '.principios-section .cms-retry-button',
  )!;

  button.click();

  fixture.detectChanges();

  expect(getPrincipiosMock).toHaveBeenCalledTimes(2);

  expect(getHistoriaMock).toHaveBeenCalledTimes(1);

  expect(getMisionVisionMock).toHaveBeenCalledTimes(1);

  expect(
    root().querySelectorAll('.principio-item').length,
  ).toBe(5);
});

});
