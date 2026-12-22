import { TestBed } from '@angular/core/testing';

import { firstValueFrom, lastValueFrom, of, throwError } from 'rxjs';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { PronunciamientosService } from './pronunciamientos.service';

describe('PronunciamientosService', () => {
  let service: PronunciamientosService;

  const contentfulMock = {
    getEntries: vi.fn(),
    getEntry: vi.fn(),
  };

  const asset = {
    sys: {
      id: 'poster-1',
      type: 'Asset',
    },
    fields: {
      title: 'Poster oficial',
      description: 'Pronunciamiento CRIDEC',
      file: {
        url: '//images.ctfassets.net/space/poster.png',
        contentType: 'image/png',
        details: {
          image: {
            width: 2000,
            height: 3000,
          },
        },
      },
    },
  };

  const entry = {
    sys: {
      id: 'pronunciamiento-1',
      contentType: {
        sys: {
          id: 'pronunciamientos',
        },
      },
    },
    fields: {
      nombrePronunciamiento: 'Pronunciamiento oficial',
      imagenPronunciamiento: asset,
    },
  };

  beforeEach(() => {
    vi.resetAllMocks();

    contentfulMock.getEntries.mockReturnValue(
      of({ items: [entry] }),
    );

    contentfulMock.getEntry.mockReturnValue(of(entry));

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: contentfulMock,
    });

    service = TestBed.inject(PronunciamientosService);
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar únicamente id y nombre', async () => {
    await lastValueFrom(service.getPronunciamientos());

    expect(contentfulMock.getEntries).toHaveBeenCalledWith({
      content_type: 'pronunciamientos',
      select: [
        'sys.id',
        'fields.nombrePronunciamiento',
      ],
      order: [
        '-sys.createdAt',
        'sys.id',
      ],
      include: 0,
      limit: 100,
    });
  });

  it('debe emitir el estado loading inicialmente', async () => {
    const state = await firstValueFrom(
      service.getPronunciamientos(),
    );

    expect(state).toEqual({
      status: 'loading',
    });
  });

  it('debe transformar el listado sin incluir imágenes', async () => {
    const state = await lastValueFrom(
      service.getPronunciamientos(),
    );

    expect(state).toEqual({
      status: 'success',
      data: [
        {
          id: 'pronunciamiento-1',
          nombre: 'Pronunciamiento oficial',
        },
      ],
    });
  });

  it('debe emitir empty cuando no existen entradas', async () => {
    contentfulMock.getEntries.mockReturnValue(
      of({ items: [] }),
    );

    const state = await lastValueFrom(
      service.getPronunciamientos(),
    );

    expect(state).toEqual({
      status: 'empty',
    });
  });

  it('debe manejar errores del listado', async () => {
    contentfulMock.getEntries.mockReturnValue(
      throwError(() => new Error('Error de red')),
    );

    const state = await lastValueFrom(
      service.getPronunciamientos(),
    );

    expect(state.status).toBe('error');
  });

  it('debe consultar el detalle por identificador', async () => {
    await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(contentfulMock.getEntry).toHaveBeenCalledWith(
      'pronunciamiento-1',
    );
  });

  it('debe diferir la consulta del detalle', async () => {
    const request$ = service.getPronunciamientoDetalle(
      'pronunciamiento-1',
    );

    expect(contentfulMock.getEntry).not.toHaveBeenCalled();

    await lastValueFrom(request$);

    expect(contentfulMock.getEntry).toHaveBeenCalledTimes(1);
  });

  it('debe transformar la imagen del detalle', async () => {
    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state).toMatchObject({
      status: 'success',
      data: {
        id: 'pronunciamiento-1',
        nombre: 'Pronunciamiento oficial',
        imagen: {
          id: 'poster-1',
          url: 'https://images.ctfassets.net/space/poster.png',
          contentType: 'image/png',
          ancho: 2000,
          alto: 3000,
        },
      },
    });
  });

  it('debe transformar un asset PDF conservando su tipo MIME y URL', async () => {
    const pdfAsset = {
      ...asset,
      sys: {
        ...asset.sys,
        id: 'documento-pdf-1',
      },
      fields: {
        ...asset.fields,
        title: 'Documento oficial PDF',
        file: {
          url: '//assets.ctfassets.net/space/pronunciamiento.pdf',
          contentType: 'application/pdf',
          details: {},
        },
      },
    };

    contentfulMock.getEntry.mockReturnValue(
      of({
        ...entry,
        fields: {
          ...entry.fields,
          imagenPronunciamiento: pdfAsset,
        },
      }),
    );

    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state).toMatchObject({
      status: 'success',
      data: {
        imagen: {
          id: 'documento-pdf-1',
          url: 'https://assets.ctfassets.net/space/pronunciamiento.pdf',
          titulo: 'Documento oficial PDF',
          contentType: 'application/pdf',
        },
      },
    });

    if (state.status === 'success') {
      expect(state.data.imagen?.ancho).toBeUndefined();
      expect(state.data.imagen?.alto).toBeUndefined();
    }
  });

  it('debe conservar el tipo MIME de otros assets sin dimensiones de imagen', async () => {
    const otherAsset = {
      ...asset,
      fields: {
        ...asset.fields,
        file: {
          url: '//assets.ctfassets.net/space/documento.docx',
          contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          details: {},
        },
      },
    };

    contentfulMock.getEntry.mockReturnValue(
      of({
        ...entry,
        fields: {
          ...entry.fields,
          imagenPronunciamiento: otherAsset,
        },
      }),
    );

    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state).toMatchObject({
      status: 'success',
      data: {
        imagen: {
          url: 'https://assets.ctfassets.net/space/documento.docx',
          contentType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        },
      },
    });
  });

  it('debe manejar un asset no resuelto', async () => {
    contentfulMock.getEntry.mockReturnValue(
      of({
        ...entry,
        fields: {
          ...entry.fields,
          imagenPronunciamiento: {
            sys: {
              id: 'poster-1',
              type: 'Link',
              linkType: 'Asset',
            },
          },
        },
      }),
    );

    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state).toMatchObject({
      status: 'success',
      data: {
        imagen: null,
      },
    });
  });

  it('debe eliminar espacios del identificador', async () => {
    await lastValueFrom(
      service.getPronunciamientoDetalle('  pronunciamiento-1  '),
    );

    expect(contentfulMock.getEntry).toHaveBeenCalledWith(
      'pronunciamiento-1',
    );
  });

  it('debe rechazar un identificador vacío', async () => {
    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('   '),
    );

    expect(state.status).toBe('error');

    expect(contentfulMock.getEntry).not.toHaveBeenCalled();
  });

  it('debe rechazar entradas de otro content type', async () => {
    contentfulMock.getEntry.mockReturnValue(
      of({
        ...entry,
        sys: {
          ...entry.sys,
          contentType: {
            sys: {
              id: 'noticias',
            },
          },
        },
      }),
    );

    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state.status).toBe('error');
  });

  it('debe manejar errores del detalle', async () => {
    contentfulMock.getEntry.mockReturnValue(
      throwError(() => ({ status: 404 })),
    );

    const state = await lastValueFrom(
      service.getPronunciamientoDetalle('pronunciamiento-1'),
    );

    expect(state).toMatchObject({
      status: 'error',
      message: 'La información solicitada no está disponible.',
    });
  });
});