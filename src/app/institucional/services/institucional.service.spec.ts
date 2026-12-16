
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
  ContentfulConfigurationError
} from '../../core/contentful/contentful.errors';

import {
  InstitucionalService
} from './institucional.service';

describe('InstitucionalService', () => {

  let service: InstitucionalService;

  const getEntriesMock = vi.fn();

  const mockCollection = {
    total: 2,
    skip: 0,
    limit: 100,
    items: [
      {
        sys: {
          id: 'mision-001'
        },
        fields: {
          tipo: 'Misión',
          contenido: 'Contenido de la misión.',
          orden: 1
        }
      },
      {
        sys: {
          id: 'vision-001'
        },
        fields: {
          tipo: 'Visión',
          contenido: 'Contenido de la visión.',
          orden: 2
        }
      }
    ]
  };

  beforeEach(() => {

    getEntriesMock.mockReset();

    getEntriesMock.mockReturnValue(
      of(mockCollection)
    );

    TestBed.configureTestingModule({
      providers: [
        {
          provide: ContentfulService,
          useValue: {
            getEntries: getEntriesMock
          }
        }
      ]
    });

    service = TestBed.inject(InstitucionalService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should query the correct content type and order', async () => {

    await lastValueFrom(
      service.getMisionVision()
    );

    expect(getEntriesMock)
      .toHaveBeenCalledExactlyOnceWith({
        content_type: 'misionVision',
        order: ['fields.orden', 'sys.id']
      });
  });

  it('should emit loading and mapped content', async () => {

    const states = await lastValueFrom(
      service.getMisionVision().pipe(
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'success',
        data: [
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
        ]
      }
    ]);
  });

  it('should emit empty when there are no entries', async () => {

    getEntriesMock.mockReturnValue(
      of({
        ...mockCollection,
        total: 0,
        items: []
      })
    );

    const states = await lastValueFrom(
      service.getMisionVision().pipe(
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'empty'
      }
    ]);
  });

  it('should emit a controlled API error', async () => {

    getEntriesMock.mockReturnValue(
      throwError(() => ({
        status: 503
      }))
    );

    const states = await lastValueFrom(
      service.getMisionVision().pipe(
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'error',
        message:
          'El servicio de contenidos presenta problemas temporales.'
      }
    ]);
  });

  it('should handle missing Contentful configuration', async () => {

    getEntriesMock.mockReturnValue(
      throwError(() =>
        new ContentfulConfigurationError(
          'Missing access token'
        )
      )
    );

    const states = await lastValueFrom(
      service.getMisionVision().pipe(
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'error',
        message:
          'El servicio de contenidos no está disponible.'
      }
    ]);
  });

  it('should preserve line breaks in content', async () => {

    const contenido =
      'Primer párrafo.\n\nSegundo párrafo.';

    getEntriesMock.mockReturnValue(
      of({
        ...mockCollection,
        total: 1,
        items: [
          {
            sys: {
              id: 'mision-001'
            },
            fields: {
              tipo: 'Misión',
              contenido,
              orden: 1
            }
          }
        ]
      })
    );

    const state = await lastValueFrom(
      service.getMisionVision()
    );

    expect(state.status).toBe('success');

    if (state.status === 'success') {
      expect(state.data[0].contenido)
        .toBe(contenido);
    }
  });
});
