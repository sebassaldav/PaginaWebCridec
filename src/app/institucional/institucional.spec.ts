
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
  BehaviorSubject,
  of
} from 'rxjs';

import { Institucional } from './institucional';

import {
  InstitucionalService
} from './services/institucional.service';

import {
  MisionVision
} from './models/mision-vision.model';

import {
  RequestState
} from '../shared/models/request-state.model';

describe('Institucional', () => {

  let component: Institucional;

  let fixture: ComponentFixture<Institucional>;

  let state$: BehaviorSubject<
    RequestState<readonly MisionVision[]>
  >;

  const getMisionVisionMock = vi.fn();

  const mockContent: readonly MisionVision[] = [
    {
      id: 'mision-001',
      tipo: 'Misión',
      contenido: 'Contenido de la misión.',
      orden: 1
    },
    {
      id: 'vision-001',
      tipo: 'Visión',
      contenido: 'Contenido de la visión.',
      orden: 2
    }
  ];

  beforeEach(async () => {

    getMisionVisionMock.mockReset();

    state$ = new BehaviorSubject<
      RequestState<readonly MisionVision[]>
    >({
      status: 'success',
      data: mockContent
    });

    getMisionVisionMock.mockReturnValue(
      state$.asObservable()
    );

    await TestBed.configureTestingModule({
      imports: [Institucional],
      providers: [
        {
          provide: InstitucionalService,
          useValue: {
            getMisionVision: getMisionVisionMock
          }
        }
      ]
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
      root().querySelectorAll<HTMLButtonElement>(
        '#accordion-mision-vision .accordion-button'
      )
    );
  }

  function getPanel(id: string): HTMLElement {
    return root().querySelector<HTMLElement>(
      `#mv-panel-${id}`
    )!;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request institutional content only once', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getMisionVisionMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render the content received from the service', () => {

    const buttons = getButtons();

    expect(buttons.length).toBe(2);

    expect(buttons[0].textContent?.trim())
      .toBe('Misión');

    expect(buttons[1].textContent?.trim())
      .toBe('Visión');

    expect(getPanel('mision-001').textContent)
      .toContain('Contenido de la misión.');

    expect(getPanel('vision-001').textContent)
      .toContain('Contenido de la visión.');
  });

  it('should expand the first panel by default', () => {

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(true);

    expect(
      getPanel('vision-001').classList.contains('show')
    ).toBe(false);
  });

  it('should expand vision and collapse mission', () => {

    getButtons()[1].click();

    fixture.detectChanges();

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(false);

    expect(
      getPanel('vision-001').classList.contains('show')
    ).toBe(true);
  });

  it('should collapse an already expanded panel', () => {

    getButtons()[0].click();

    fixture.detectChanges();

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(false);

    expect(
      getPanel('vision-001').classList.contains('show')
    ).toBe(false);
  });

  it('should reopen a previously collapsed panel', () => {

    getButtons()[0].click();

    fixture.detectChanges();

    getButtons()[0].click();

    fixture.detectChanges();

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(true);
  });

  it('should generate unique accordion identifiers', () => {

    const elements = Array.from(
      root().querySelectorAll(
        '#accordion-mision-vision [id]'
      )
    );

    const ids = elements.map(element => element.id);

    expect(ids.length).toBe(4);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should update accessibility attributes', () => {

    const buttons = getButtons();

    expect(
      buttons[0].getAttribute('aria-expanded')
    ).toBe('true');

    expect(
      buttons[1].getAttribute('aria-expanded')
    ).toBe('false');

    buttons[1].click();

    fixture.detectChanges();

    expect(
      buttons[0].getAttribute('aria-expanded')
    ).toBe('false');

    expect(
      buttons[1].getAttribute('aria-expanded')
    ).toBe('true');

    expect(
      buttons[1].getAttribute('aria-controls')
    ).toBe('mv-panel-vision-001');

    expect(
      getPanel('vision-001')
        .getAttribute('aria-labelledby')
    ).toBe('mv-heading-vision-001');
  });

  it('should display the loading state', () => {

    state$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    expect(
      root().querySelector('.spinner-border')
    ).not.toBeNull();

    expect(root().textContent)
      .toContain('Cargando información institucional');

    expect(getButtons().length).toBe(0);
  });

  it('should display the empty state', () => {

    state$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(root().textContent)
      .toContain('No hay información institucional');

    expect(getButtons().length).toBe(0);
  });

  it('should display a controlled error message', () => {

    state$.next({
      status: 'error',
      message: 'El servicio de contenidos no está disponible.'
    });

    fixture.detectChanges();

    expect(root().textContent)
      .toContain(
        'El servicio de contenidos no está disponible.'
      );

    expect(
      root().querySelector('.cms-retry-button')
    ).not.toBeNull();
  });

  it('should retry a failed request', () => {

    state$.next({
      status: 'error',
      message: 'Error temporal.'
    });

    fixture.detectChanges();

    getMisionVisionMock.mockReturnValue(
      of({
        status: 'success',
        data: mockContent
      })
    );

    const retryButton =
      root().querySelector<HTMLButtonElement>(
        '.cms-retry-button'
      )!;

    retryButton.click();

    fixture.detectChanges();

    expect(getMisionVisionMock)
      .toHaveBeenCalledTimes(2);

    expect(getButtons().length).toBe(2);

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(true);
  });

  it('should not request content when toggling panels', () => {

    getButtons()[1].click();

    fixture.detectChanges();

    getButtons()[0].click();

    fixture.detectChanges();

    expect(getMisionVisionMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render plain text without interpreting HTML', () => {

    const contenido =
      '<strong>Texto de prueba</strong>';

    state$.next({
      status: 'success',
      data: [
        {
          ...mockContent[0],
          contenido
        }
      ]
    });

    fixture.detectChanges();

    const panel = getPanel('mision-001');

    expect(panel.textContent)
      .toContain(contenido);

    expect(
      panel.querySelector('strong')
    ).toBeNull();
  });

  it('should render content arriving asynchronously', async () => {

    state$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    expect(getButtons().length).toBe(0);

    await Promise.resolve();

    state$.next({
      status: 'success',
      data: mockContent
    });

    fixture.detectChanges();

    expect(getButtons().length).toBe(2);

    expect(
      getPanel('mision-001').classList.contains('show')
    ).toBe(true);
  });
});
