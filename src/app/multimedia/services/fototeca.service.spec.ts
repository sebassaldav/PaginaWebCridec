import { TestBed } from '@angular/core/testing';

import { describe, beforeEach, expect, it, vi } from 'vitest';

import { of, throwError, lastValueFrom } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { FototecaService } from './fototeca.service';

describe('FototecaService', () => {
  let service: FototecaService;

  const getEntries = vi.fn();

  function createAsset(contentType = 'image/jpeg') {
    return {
      sys: {
        id: 'asset-1',
        type: 'Asset',
      },
      fields: {
        title: 'Fotografía institucional',
        description: 'Registro fotográfico',
        file: {
          url: '//images.ctfassets.net/space/photo.jpg',
          contentType,
          fileName: 'photo.jpg',
          details: {
            size: 250000,
            image: {
              width: 1600,
              height: 1200,
            },
          },
        },
      },
    };
  }

  function createEntry(overrides: Record<string, unknown> = {}, id = 'photo-1') {
    return {
      sys: {
        id,
      },
      fields: {
        nombreActividad: 'Encuentro comunitario',
        contenidoFototeca: createAsset(),
        descripcionFototeca: 'Registro de la actividad.',
        autorFotografia: 'Equipo de comunicaciones',
        ...overrides,
      },
    };
  }

  function createResponse(
    items: unknown[] = [createEntry()],
    total = items.length,
    skip = 0,
    limit = 9,
  ) {
    return {
      items,
      total,
      skip,
      limit,
    };
  }

  beforeEach(() => {
    getEntries.mockReset();

    getEntries.mockReturnValue(of(createResponse()));

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: {
        getEntries,
      },
    });

    service = TestBed.inject(FototecaService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should query the first page by default', async () => {
    await lastValueFrom(service.getFotografias());

    expect(getEntries).toHaveBeenCalledTimes(1);

    expect(getEntries).toHaveBeenCalledWith({
      content_type: 'fototeca',
      order: ['-sys.createdAt', 'sys.id'],
      include: 1,
      skip: 0,
      limit: 9,
    });
  });

  it('should calculate pagination correctly', async () => {
    await lastValueFrom(service.getFotografias(2, 6));

    expect(getEntries).toHaveBeenCalledWith({
      content_type: 'fototeca',
      order: ['-sys.createdAt', 'sys.id'],
      include: 1,
      skip: 12,
      limit: 6,
    });
  });

  it('should defer the request until subscription', async () => {
    const result$ = service.getFotografias();

    expect(getEntries).not.toHaveBeenCalled();

    await lastValueFrom(result$);

    expect(getEntries).toHaveBeenCalledTimes(1);
  });

  it('should emit loading before success', () => {
    const statuses: string[] = [];

    service.getFotografias().subscribe((state) => {
      statuses.push(state.status);
    });

    expect(statuses).toEqual(['loading', 'success']);
  });

  it('should map a photography entry', async () => {
    const state = await lastValueFrom(service.getFotografias());

    expect(state).toEqual({
      status: 'success',
      data: {
        items: [
          {
            id: 'photo-1',
            nombreActividad: 'Encuentro comunitario',
            descripcion: 'Registro de la actividad.',
            autor: 'Equipo de comunicaciones',
            imagen: {
              id: 'asset-1',
              url: 'https://images.ctfassets.net/space/photo.jpg',
              titulo: 'Fotografía institucional',
              descripcion: 'Registro fotográfico',
              contentType: 'image/jpeg',
              ancho: 1600,
              alto: 1200,
            },
          },
        ],
        total: 1,
        skip: 0,
        limit: 9,
      },
    });
  });

  it('should support a missing author', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            autorFotografia: undefined,
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].autor).toBeNull();
    }
  });

  it('should normalize a blank author', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            autorFotografia: '   ',
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].autor).toBeNull();
    }
  });

  it('should trim the author name', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            autorFotografia: '  CRIDEC  ',
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].autor).toBe('CRIDEC');
    }
  });

  it('should handle a missing image', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            contenidoFototeca: undefined,
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].imagen).toBeNull();
    }
  });

  it('should handle an unresolved image link', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            contenidoFototeca: {
              sys: {
                id: 'missing-asset',
                type: 'Link',
                linkType: 'Asset',
              },
            },
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].imagen).toBeNull();
    }
  });

  it('should reject non-image assets', async () => {
    getEntries.mockReturnValue(
      of(
        createResponse([
          createEntry({
            contenidoFototeca: createAsset('application/pdf'),
          }),
        ]),
      ),
    );

    const state = await lastValueFrom(service.getFotografias());

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.items[0].imagen).toBeNull();
    }
  });

  it('should preserve pagination metadata', async () => {
    getEntries.mockReturnValue(of(createResponse([createEntry()], 25, 18, 9)));

    const state = await lastValueFrom(service.getFotografias(2, 9));

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data.total).toBe(25);

      expect(state.data.skip).toBe(18);

      expect(state.data.limit).toBe(9);
    }
  });

  it('should return empty when no photographs exist', async () => {
    getEntries.mockReturnValue(of(createResponse([])));

    expect(await lastValueFrom(service.getFotografias())).toEqual({
      status: 'empty',
    });
  });

  it('should preserve an empty out-of-range page', async () => {
    getEntries.mockReturnValue(of(createResponse([], 10, 18, 9)));

    expect(await lastValueFrom(service.getFotografias(2, 9))).toEqual({
      status: 'success',
      data: {
        items: [],
        total: 10,
        skip: 18,
        limit: 9,
      },
    });
  });

  it.each([
    ['negative index', -1, 9],
    ['fractional index', 1.5, 9],
    ['NaN index', NaN, 9],
    ['infinite index', Infinity, 9],
    ['zero page size', 0, 0],
    ['negative page size', 0, -1],
    ['fractional page size', 0, 2.5],
    ['excessive page size', 0, 101],
    ['NaN page size', 0, NaN],
    ['unsafe offset', Number.MAX_SAFE_INTEGER, 9],
  ])('should reject %s', async (_, pageIndex, pageSize) => {
    const state = await lastValueFrom(service.getFotografias(pageIndex, pageSize));

    expect(state.status).toBe('error');

    expect(getEntries).not.toHaveBeenCalled();
  });

  it('should handle unauthorized requests', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 401,
      })),
    );

    expect(await lastValueFrom(service.getFotografias())).toEqual({
      status: 'error',
      message: 'El servicio de contenidos no está disponible.',
    });
  });

  it('should handle server errors', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 500,
      })),
    );

    expect(await lastValueFrom(service.getFotografias())).toEqual({
      status: 'error',
      message: 'El servicio de contenidos presenta problemas temporales.',
    });
  });

  it('should handle unexpected errors', async () => {
    getEntries.mockReturnValue(throwError(() => new Error('Network error')));

    expect(await lastValueFrom(service.getFotografias())).toEqual({
      status: 'error',
      message: 'No fue posible cargar la información. Inténtalo nuevamente.',
    });
  });
});
