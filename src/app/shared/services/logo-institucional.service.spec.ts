
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  defer,
  lastValueFrom,
  of,
  throwError,
  toArray
} from 'rxjs';

import {
  ContentfulService
} from '../../core/contentful/contentful.service';

import {
  LogoInstitucionalService
} from './logo-institucional.service';

describe('LogoInstitucionalService', () => {

  let service: LogoInstitucionalService;

  const getEntriesMock = vi.fn();

  const asset = {
    sys: {
      id: 'logo-asset-1',
      type: 'Asset'
    },

    fields: {
      title: 'Logo CRIDEC',

      description: 'Logo institucional blanco',

      file: {
        url: '//images.ctfassets.net/space/logo.png',

        contentType: 'image/png',

        details: {
          size: 100000,

          image: {
            width: 800,
            height: 400
          }
        }
      }
    }
  };

  const response = {
    items: [
      {
        sys: {
          id: 'logo-entry-1'
        },

        fields: {
          logo: asset
        }
      }
    ],

    total: 1,

    skip: 0,

    limit: 1
  };

  beforeEach(() => {

    getEntriesMock.mockReset();

    getEntriesMock.mockReturnValue(
      of(response)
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
      LogoInstitucionalService
    );
  });

  it('should create the service', () => {

    expect(service).toBeTruthy();
  });

  it('should query the correct content type', async () => {

    await lastValueFrom(service.getLogo());

    expect(getEntriesMock)
      .toHaveBeenCalledExactlyOnceWith({
        content_type: 'logo',

        order: [
          '-sys.updatedAt',
          'sys.id'
        ],

        include: 1,

        limit: 1
      });
  });

  it('should emit loading and success states', async () => {

    const states = await lastValueFrom(
      service.getLogo().pipe(toArray())
    );

    expect(states[0]).toEqual({
      status: 'loading'
    });

    expect(states[1].status).toBe('success');
  });

  it('should map the logo asset correctly', async () => {

    const state = await lastValueFrom(
      service.getLogo()
    );

    expect(state).toEqual({
      status: 'success',

      data: {
        id: 'logo-asset-1',

        url:
          'https://images.ctfassets.net/space/logo.png',

        titulo: 'Logo CRIDEC',

        descripcion: 'Logo institucional blanco',

        contentType: 'image/png',

        ancho: 800,

        alto: 400
      }
    });
  });

  it('should return an empty state when no entry exists', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: [],

        total: 0
      })
    );

    const state = await lastValueFrom(
      service.getLogo()
    );

    expect(state).toEqual({
      status: 'empty'
    });
  });

  it('should handle unresolved asset links', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: [
          {
            fields: {
              logo: {
                sys: {
                  id: 'unresolved-asset',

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
      service.getLogo()
    );

    expect(state).toEqual({
      status: 'empty'
    });
  });

  it('should reject non-image assets', async () => {

    getEntriesMock.mockReturnValue(
      of({
        items: [
          {
            fields: {
              logo: {
                ...asset,

                fields: {
                  ...asset.fields,

                  file: {
                    ...asset.fields.file,

                    contentType: 'application/pdf'
                  }
                }
              }
            }
          }
        ]
      })
    );

    const state = await lastValueFrom(
      service.getLogo()
    );

    expect(state).toEqual({
      status: 'empty'
    });
  });

  it('should handle Contentful errors', async () => {

    getEntriesMock.mockReturnValue(
      throwError(() => ({
        status: 503
      }))
    );

    const state = await lastValueFrom(
      service.getLogo()
    );

    expect(state).toEqual({
      status: 'error',

      message:
        'El servicio de contenidos presenta problemas temporales.'
    });
  });

  it('should share a single request between consumers', async () => {

    const requestMock = vi.fn();

    getEntriesMock.mockReturnValue(
      defer(() => {

        requestMock();

        return of(response);
      })
    );

    const [navbarState, footerState] =
      await Promise.all([
        lastValueFrom(service.getLogo()),

        lastValueFrom(service.getLogo())
      ]);

    expect(navbarState).toEqual(footerState);

    expect(requestMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should reuse the cached response for later subscribers', async () => {

    const requestMock = vi.fn();

    getEntriesMock.mockReturnValue(
      defer(() => {

        requestMock();

        return of(response);
      })
    );

    await lastValueFrom(service.getLogo());

    const states = await lastValueFrom(
      service.getLogo().pipe(toArray())
    );

    expect(states).toHaveLength(1);

    expect(states[0].status).toBe('success');

    expect(requestMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should not execute the request before subscription', () => {

    const requestMock = vi.fn();

    getEntriesMock.mockReturnValue(
      defer(() => {

        requestMock();

        return of(response);
      })
    );

    service.getLogo();

    expect(requestMock)
      .not.toHaveBeenCalled();
  });

});
