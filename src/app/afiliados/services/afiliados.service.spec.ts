import { TestBed } from '@angular/core/testing';

import { describe, it, expect, beforeEach, vi } from 'vitest';

import { firstValueFrom, lastValueFrom, of, throwError, toArray } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { AfiliadosService } from './afiliados.service';

describe('AfiliadosService', () => {
  let service: AfiliadosService;

  const contentfulMock = {
    getEntries: vi.fn(),
    getEntry: vi.fn(),
  };

  const logo = {
    sys: {
      id: 'asset-001',
      type: 'Asset',
    },
    fields: {
      title: 'Logo del afiliado',
      description: 'Logo institucional',
      file: {
        url: '//images.ctfassets.net/test/logo.png',
        contentType: 'image/png',
        details: {
          image: {
            width: 500,
            height: 500,
          },
        },
      },
    },
  };

  const entry = {
    sys: {
      id: 'afiliado-001',
      contentType: {
        sys: {
          id: 'afiliados',
        },
      },
    },
    fields: {
      nombreAfiliado: 'Afiliado de prueba',
      logo,
      contenido: 'Contenido completo de prueba.',
    },
  };

  beforeEach(() => {
    vi.resetAllMocks();

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: contentfulMock,
    });

    service = TestBed.inject(AfiliadosService);

    expect(TestBed.inject(ContentfulService)).toBe(contentfulMock);
  });

  it('debe crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar el content type afiliados', async () => {
    contentfulMock.getEntries.mockReturnValue(of({ items: [entry] }));

    await lastValueFrom(service.getAfiliados());

    expect(contentfulMock.getEntries).toHaveBeenCalledWith({
      content_type: 'afiliados',
      select: ['sys.id', 'fields.nombreAfiliado', 'fields.logo', 'fields.orden'],
      order: ['fields.orden', 'sys.id'],
      include: 1,
      limit: 100,
    });
  });

  it('debe emitir inicialmente loading', async () => {
    contentfulMock.getEntries.mockReturnValue(of({ items: [entry] }));

    const state = await firstValueFrom(service.getAfiliados());

    expect(state).toEqual({
      status: 'loading',
    });
  });

  it('debe transformar el listado correctamente', async () => {
    contentfulMock.getEntries.mockReturnValue(of({ items: [entry] }));

    const state = await lastValueFrom(service.getAfiliados());

    expect(state).toEqual({
      status: 'success',
      data: [
        {
          id: 'afiliado-001',
          nombre: 'Afiliado de prueba',
          logo: {
            id: 'asset-001',
            url: 'https://images.ctfassets.net/test/logo.png',
            titulo: 'Logo del afiliado',
            descripcion: 'Logo institucional',
            contentType: 'image/png',
            ancho: 500,
            alto: 500,
          },
        },
      ],
    });
  });

  it('no debe incluir contenido completo en el listado', async () => {
    contentfulMock.getEntries.mockReturnValue(of({ items: [entry] }));

    const state = await lastValueFrom(service.getAfiliados());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0]).not.toHaveProperty('contenido');
    }
  });

  it('debe emitir empty cuando no existen afiliados', async () => {
    contentfulMock.getEntries.mockReturnValue(of({ items: [] }));

    const state = await lastValueFrom(service.getAfiliados());

    expect(state).toEqual({
      status: 'empty',
    });
  });

  it('debe emitir error si falla el listado', async () => {
    contentfulMock.getEntries.mockReturnValue(throwError(() => ({ status: 503 })));

    const state = await lastValueFrom(service.getAfiliados());

    expect(state).toEqual({
      status: 'error',
      message: 'El servicio de contenidos presenta problemas temporales.',
    });
  });

  it('debe manejar un logo no disponible', async () => {
    const unresolvedEntry = {
      ...entry,
      fields: {
        ...entry.fields,
        logo: {
          sys: {
            id: 'asset-no-publicado',
            type: 'Link',
            linkType: 'Asset',
          },
        },
      },
    };

    contentfulMock.getEntries.mockReturnValue(of({ items: [unresolvedEntry] }));

    const state = await lastValueFrom(service.getAfiliados());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0].logo).toBeNull();
    }
  });

  it('debe transformar el detalle completo', async () => {
    contentfulMock.getEntry.mockReturnValue(of(entry));

    const state = await lastValueFrom(service.getAfiliadoDetalle('afiliado-001'));

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.id).toBe('afiliado-001');

      expect(state.data.nombre).toBe('Afiliado de prueba');

      expect(state.data.contenido).toBe('Contenido completo de prueba.');

      expect(state.data.logo?.id).toBe('asset-001');
    }
  });

  it('debe diferir la consulta del detalle', async () => {
    contentfulMock.getEntry.mockReturnValue(of(entry));

    const state$ = service.getAfiliadoDetalle('afiliado-001');

    expect(contentfulMock.getEntry).not.toHaveBeenCalled();

    await lastValueFrom(state$);

    expect(contentfulMock.getEntry).toHaveBeenCalledWith('afiliado-001');
  });

  it('debe limpiar espacios del identificador', async () => {
    contentfulMock.getEntry.mockReturnValue(of(entry));

    await lastValueFrom(service.getAfiliadoDetalle('  afiliado-001  '));

    expect(contentfulMock.getEntry).toHaveBeenCalledWith('afiliado-001');
  });

  it('debe rechazar identificadores vacios', async () => {
    const state = await lastValueFrom(service.getAfiliadoDetalle('   '));

    expect(state.status).toBe('error');

    expect(contentfulMock.getEntry).not.toHaveBeenCalled();
  });

  it('debe rechazar otros tipos de contenido', async () => {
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

    const state = await lastValueFrom(service.getAfiliadoDetalle('afiliado-001'));

    expect(state.status).toBe('error');
  });

  it('debe manejar un detalle no encontrado', async () => {
    contentfulMock.getEntry.mockReturnValue(throwError(() => ({ status: 404 })));

    const state = await lastValueFrom(service.getAfiliadoDetalle('no-existe'));

    expect(state).toEqual({
      status: 'error',
      message: 'La información solicitada no está disponible.',
    });
  });

  it('debe emitir loading y success en el detalle', async () => {
    contentfulMock.getEntry.mockReturnValue(of(entry));

    const states = await lastValueFrom(service.getAfiliadoDetalle('afiliado-001').pipe(toArray()));

    expect(states.map((state) => state.status)).toEqual(['loading', 'success']);
  });
});
