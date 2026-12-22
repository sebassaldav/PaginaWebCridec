import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';

import { BehaviorSubject } from 'rxjs';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { PronunciamientoDetalle } from './pronunciamiento-detalle';

import { PronunciamientosService } from '../../services/pronunciamientos.service';

import type {
  PronunciamientoDetalle as PronunciamientoDetalleModel,
} from '../../models/pronunciamiento.model';

import type { RequestState } from '../../../shared/models/request-state.model';

describe('PronunciamientoDetalle', () => {
  let fixture: ComponentFixture<PronunciamientoDetalle>;

  const state$ = new BehaviorSubject<
    RequestState<PronunciamientoDetalleModel>
  >({
    status: 'loading',
  });

  const serviceMock = {
    getPronunciamientoDetalle: vi.fn(),
  };

  const dialogRefMock = {
    close: vi.fn(),
  };

  const pronunciamiento: PronunciamientoDetalleModel = {
    id: 'pronunciamiento-1',
    nombre: 'Pronunciamiento oficial',
    imagen: {
      id: 'poster-1',
      url: 'https://images.ctfassets.net/space/poster.png',
      titulo: 'Poster oficial',
      descripcion: 'Pronunciamiento CRIDEC',
      contentType: 'image/png',
      ancho: 2000,
      alto: 3000,
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    state$.next({
      status: 'loading',
    });

    serviceMock.getPronunciamientoDetalle.mockReturnValue(
      state$,
    );

    TestBed.configureTestingModule({
      imports: [PronunciamientoDetalle],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            pronunciamientoId: 'pronunciamiento-1',
          },
        },
        {
          provide: MatDialogRef,
          useValue: dialogRefMock,
        },
      ],
    });

    TestBed.overrideProvider(PronunciamientosService, {
      useValue: serviceMock,
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(
      PronunciamientoDetalle,
    );

    fixture.detectChanges();
  });

  function render(
    state: RequestState<PronunciamientoDetalleModel>,
  ): void {
    state$.next(state);

    fixture.detectChanges();
  }

  function renderSuccess(): void {
    render({
      status: 'success',
      data: pronunciamiento,
    });
  }

  it('debe crear el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('debe consultar el identificador recibido', () => {
    expect(
      serviceMock.getPronunciamientoDetalle,
    ).toHaveBeenCalledWith('pronunciamiento-1');
  });

  it('debe mostrar el estado de carga', () => {
    expect(fixture.nativeElement.textContent).toContain(
      'Cargando pronunciamiento',
    );
  });

  it('debe mostrar el nombre del pronunciamiento', () => {
    renderSuccess();

    expect(fixture.nativeElement.textContent).toContain(
      'Pronunciamiento oficial',
    );
  });

  it('debe mostrar el poster optimizado', () => {
    renderSuccess();

    const image: HTMLImageElement =
      fixture.nativeElement.querySelector('.poster-image');

    const url = new URL(image.src);

    expect(url.searchParams.get('w')).toBe('1600');

    expect(url.searchParams.get('q')).toBe('95');

    expect(url.searchParams.get('fm')).toBe('webp');
  });

  it('no debe ampliar imágenes pequeñas', () => {
    render({
      status: 'success',
      data: {
        ...pronunciamiento,
        imagen: {
          ...pronunciamiento.imagen!,
          ancho: 800,
        },
      },
    });

    const image: HTMLImageElement =
      fixture.nativeElement.querySelector('.poster-image');

    expect(
      new URL(image.src).searchParams.get('w'),
    ).toBe('800');
  });

  it('debe conservar el enlace a la imagen original', () => {
    renderSuccess();

    const link: HTMLAnchorElement =
      fixture.nativeElement.querySelector('.original-link');

    expect(link.href).toBe(pronunciamiento.imagen!.url);

    expect(link.target).toBe('_blank');

    expect(link.rel).toContain('noopener');
  });

  it('debe mostrar un PDF en el visor integrado y ofrecer abrirlo aparte', () => {
    const pdfUrl = 'https://assets.ctfassets.net/space/pronunciamiento.pdf';

    render({
      status: 'success',
      data: {
        ...pronunciamiento,
        imagen: {
          ...pronunciamiento.imagen!,
          url: pdfUrl,
          contentType: 'application/pdf',
        },
      },
    });

    const viewer: HTMLIFrameElement =
      fixture.nativeElement.querySelector('.pdf-viewer');

    const link: HTMLAnchorElement =
      fixture.nativeElement.querySelector('.original-link');

    expect(viewer).not.toBeNull();
    expect(viewer.src).toBe(pdfUrl);
    expect(viewer.title).toBe('Documento PDF: Pronunciamiento oficial');
    expect(link.href).toBe(pdfUrl);
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(fixture.nativeElement.querySelector('.poster-image')).toBeNull();
  });

  it('no debe incrustar documentos PDF alojados fuera del CDN de Contentful', () => {
    render({
      status: 'success',
      data: {
        ...pronunciamiento,
        imagen: {
          ...pronunciamiento.imagen!,
          url: 'https://example.com/documento.pdf',
          contentType: 'application/pdf',
        },
      },
    });

    expect(
      fixture.nativeElement.querySelector('.pdf-viewer'),
    ).toBeNull();

    expect(fixture.nativeElement.textContent).toContain(
      'dirección segura de Contentful',
    );
  });

  it('debe mostrar un estado no compatible para otros tipos de archivo', () => {
    render({
      status: 'success',
      data: {
        ...pronunciamiento,
        imagen: {
          ...pronunciamiento.imagen!,
          contentType: 'application/msword',
        },
      },
    });

    expect(
      fixture.nativeElement.querySelector('.pdf-viewer'),
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('.poster-image'),
    ).toBeNull();

    expect(fixture.nativeElement.textContent).toContain(
      'formato compatible',
    );
  });

  it('debe manejar errores de carga de imagen', () => {
    renderSuccess();

    const image: HTMLImageElement =
      fixture.nativeElement.querySelector('.poster-image');

    image.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.poster-image'),
    ).toBeNull();

    expect(
      fixture.nativeElement.querySelector('.original-link'),
    ).not.toBeNull();
  });

  it('debe mostrar el estado vacío', () => {
    render({
      status: 'empty',
    });

    expect(fixture.nativeElement.textContent).toContain(
      'El pronunciamiento no está disponible',
    );
  });

  it('debe mostrar errores de consulta', () => {
    render({
      status: 'error',
      message: 'Error al consultar el pronunciamiento',
    });

    expect(fixture.nativeElement.textContent).toContain(
      'Error al consultar el pronunciamiento',
    );
  });

  it('debe permitir reintentar la consulta', () => {
    render({
      status: 'error',
      message: 'Error de consulta',
    });

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.retry-button');

    button.click();

    expect(
      serviceMock.getPronunciamientoDetalle,
    ).toHaveBeenCalledTimes(2);
  });

  it('debe proporcionar un botón de cierre accesible', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('.dialog-close');

    expect(button.getAttribute('aria-label')).toBe(
      'Cerrar pronunciamiento',
    );
  });
});