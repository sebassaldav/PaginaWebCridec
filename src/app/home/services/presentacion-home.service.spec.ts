import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  lastValueFrom,
  of,
  throwError,
  toArray
} from 'rxjs';

import {
  ContentfulService
} from '../../core/contentful/contentful.service';

import {
  PresentacionHomeService
} from './presentacion-home.service';

describe('PresentacionHomeService', () => {

  let service: PresentacionHomeService;

  const getEntriesMock = vi.fn();

  const banner = {
    sys: {
      id: 'banner-1',
      type: 'Asset'
    },

    fields: {
      title: 'Banner institucional',

      description: 'Imagen institucional del CRIDEC',

      file: {
        url:
          '//images.ctfassets.net/space/banner.png',

        contentType: 'image/png',

        details: {
          size: 500000,

          image: {
            width: 800,
            height: 1600
          }
        }
      }
    }
  };

  const entry = {
    sys: {
      id: 'presentacion-1'
    },

    fields: {
      titulo: 'Consejo Regional Indígena de Caldas',

      contenido: 'Primer párrafo.\n\nSegundo párrafo.',

      bannerIzquierdo: banner,

      bannerDerecho: banner,

      cantidadCabildos: 16,

      cantidadMunicipios: 10,

      poblacionIndigena: '72 mil+'
    }
  };

  beforeEach(() => {

    getEntriesMock.mockReset();

    getEntriesMock.mockReturnValue(
      of({
        items: [entry]
      })
    );

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(
      ContentfulService,
      {
        useValue: {
          getEntries: getEntriesMock
        }
      }
    );

    service = TestBed.inject(
      PresentacionHomeService
    );
  });

  it('should create the service', () => {

    expect(service).toBeTruthy();
  });

  it('should query the presentacionHome content type', async () => {

    await lastValueFrom(
      service.getPresentacion()
    );

    expect(getEntriesMock)
      .toHaveBeenCalledExactlyOnceWith({
        content_type: 'presentacionHome',

        order: [
          '-sys.updatedAt',
          'sys.id'
        ],

        include: 1,

        limit: 1
      });
  });

  it('should emit loading before success', async () => {

    const states = await lastValueFrom(
      service.getPresentacion().pipe(toArray())
    );

    expect(
      states.map(state => state.status)
    ).toEqual([
      'loading',
      'success'
    ]);
  });

  it('should map the presentation fields', async () => {

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    expect(state.status).toBe('success');

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data).toMatchObject({
      id: 'presentacion-1',

      titulo: 'Consejo Regional Indígena de Caldas',

      cantidadCabildos: 16,

      cantidadMunicipios: 10,

      poblacionIndigena: '72 mil+'
    });
  });

  it('should preserve paragraph line breaks', async () => {

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.contenido).toBe(
      'Primer párrafo.\n\nSegundo párrafo.'
    );
  });

  it('should map both banners', async () => {

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.bannerIzquierdo?.url)
      .toBe(
        'https://images.ctfassets.net/space/banner.png'
      );

    expect(state.data?.bannerDerecho?.url)
      .toBe(
        'https://images.ctfassets.net/space/banner.png'
      );
  });

  it('should preserve original banner dimensions', async () => {

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.bannerIzquierdo)
      .toMatchObject({
        ancho: 800,

        alto: 1600
      });
  });

  it('should handle missing banners', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: [
          {
            ...entry,

            fields: {
              ...entry.fields,

              bannerIzquierdo: undefined,

              bannerDerecho: undefined
            }
          }
        ]
      })
    );

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.bannerIzquierdo).toBeNull();

    expect(state.data?.bannerDerecho).toBeNull();
  });

  it('should handle unresolved banner assets', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: [
          {
            ...entry,

            fields: {
              ...entry.fields,

              bannerIzquierdo: {
                sys: {
                  id: 'missing-banner',

                  type: 'Link',

                  linkType: 'Asset'
                }
              }
            }
          }
        ]
      })
    );

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.bannerIzquierdo).toBeNull();

    expect(state.data?.bannerDerecho).not.toBeNull();
  });

  it('should reject non-image banner assets', async () => {

    const pdfAsset = {
      ...banner,

      fields: {
        ...banner.fields,

        file: {
          ...banner.fields.file,

          contentType: 'application/pdf'
        }
      }
    };

    getEntriesMock.mockReturnValue(
      of({
        items: [
          {
            ...entry,

            fields: {
              ...entry.fields,

              bannerIzquierdo: pdfAsset
            }
          }
        ]
      })
    );

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    if (state.status !== 'success') {
      throw new Error('Expected success state');
    }

    expect(state.data?.bannerIzquierdo).toBeNull();
  });

  it('should emit empty when no presentation exists', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: []
      })
    );

    const states = await lastValueFrom(
      service.getPresentacion().pipe(toArray())
    );

    expect(states).toEqual([
      { status: 'loading' },

      { status: 'empty' }
    ]);
  });

  it('should emit an error state on request failure', async () => {

    getEntriesMock.mockReturnValue(
      throwError(() => ({
        status: 503
      }))
    );

    const state = await lastValueFrom(
      service.getPresentacion()
    );

    expect(state).toEqual({
      status: 'error',

      message:
        'El servicio de contenidos presenta problemas temporales.'
    });
  });

});