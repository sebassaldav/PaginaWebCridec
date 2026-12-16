import { TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { lastValueFrom, of, throwError, toArray } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { ConsejeriasService } from './consejerias.service';

describe('ConsejeriasService', () => {
  let service: ConsejeriasService;

  const getEntriesMock = vi.fn();

  const imageAsset = {
    sys: {
      id: 'imagen-1',
      type: 'Asset',
    },

    fields: {
      title: 'Consejería de Comunicaciones',

      description: 'Pieza institucional',

      file: {
        url: '//images.ctfassets.net/space/consejeria.png',

        contentType: 'image/png',

        details: {
          size: 1500000,

          image: {
            width: 2400,
            height: 1800,
          },
        },
      },
    },
  };

  const createEntry = (
    id = 'consejeria-1',
    nombre = 'Consejería de Comunicaciones',
    imagen: unknown = imageAsset,
    descripcion = 'Descripción de la consejería.',
  ) => ({
    sys: {
      id,
    },

    fields: {
      nombreConsejeria: nombre,

      imagenConsejeria: imagen,

      descripcionConsejeria: descripcion,
    },
  });

  beforeEach(() => {
    getEntriesMock.mockReset();

    getEntriesMock.mockReturnValue(
      of({
        items: [createEntry()],
      }),
    );

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: {
        getEntries: getEntriesMock,
      },
    });

    service = TestBed.inject(ConsejeriasService);
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should query the consejerias content type', async () => {
    await lastValueFrom(service.getConsejerias());

    expect(getEntriesMock).toHaveBeenCalledExactlyOnceWith({
      content_type: 'consejerias',

      order: ['fields.nombreConsejeria', 'sys.id'],

      include: 1,

      limit: 100,
    });
  });

  it('should emit loading before success', async () => {
    const states = await lastValueFrom(service.getConsejerias().pipe(toArray()));

    expect(states.map((state) => state.status)).toEqual(['loading', 'success']);
  });

  it('should map the entry fields', async () => {
    const state = await lastValueFrom(service.getConsejerias());

    expect(state.status).toBe('success');

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0]).toMatchObject({
      id: 'consejeria-1',

      nombre: 'Consejería de Comunicaciones',

      descripcion: 'Descripción de la consejería.',
    });
  });

  it('should preserve the original image URL', async () => {
    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0].imagen?.url).toBe('https://images.ctfassets.net/space/consejeria.png');
  });

  it('should preserve original image dimensions', async () => {
    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0].imagen).toMatchObject({
      ancho: 2400,
      alto: 1800,
      contentType: 'image/png',
    });
  });

  it('should handle unresolved image assets', async () => {
    getEntriesMock.mockReturnValue(
      of({
        items: [
          createEntry('consejeria-1', 'Comunicaciones', {
            sys: {
              id: 'missing-image',
              type: 'Link',
              linkType: 'Asset',
            },
          }),
        ],
      }),
    );

    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0].imagen).toBeNull();
  });

  it('should reject non-image assets', async () => {
    const pdfAsset = {
      ...imageAsset,

      fields: {
        ...imageAsset.fields,

        file: {
          ...imageAsset.fields.file,

          contentType: 'application/pdf',
        },
      },
    };

    getEntriesMock.mockReturnValue(
      of({
        items: [createEntry('consejeria-1', 'Comunicaciones', pdfAsset)],
      }),
    );

    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0].imagen).toBeNull();
  });

  it('should preserve description line breaks', async () => {
    const descripcion = 'Primer párrafo.\n\nSegundo párrafo.';

    getEntriesMock.mockReturnValue(
      of({
        items: [createEntry('consejeria-1', 'Comunicaciones', imageAsset, descripcion)],
      }),
    );

    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data[0].descripcion).toBe(descripcion);
  });

  it('should map multiple entries', async () => {
    getEntriesMock.mockReturnValue(
      of({
        items: [
          createEntry('1', 'Comunicaciones'),
          createEntry('2', 'Educación'),
          createEntry('3', 'Salud'),
        ],
      }),
    );

    const state = await lastValueFrom(service.getConsejerias());

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data).toHaveLength(3);

    expect(state.data.map((item) => item.nombre)).toEqual(['Comunicaciones', 'Educación', 'Salud']);
  });

  it('should emit empty when no entries exist', async () => {
    getEntriesMock.mockReturnValue(
      of({
        items: [],
      }),
    );

    const states = await lastValueFrom(service.getConsejerias().pipe(toArray()));

    expect(states).toEqual([{ status: 'loading' }, { status: 'empty' }]);
  });

  it('should emit an error state on request failure', async () => {
    getEntriesMock.mockReturnValue(
      throwError(() => ({
        status: 503,
      })),
    );

    const state = await lastValueFrom(service.getConsejerias());

    expect(state).toEqual({
      status: 'error',

      message: 'El servicio de contenidos presenta problemas temporales.',
    });
  });
});
