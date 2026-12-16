
import { TestBed } from '@angular/core/testing';

import {
  firstValueFrom,
  lastValueFrom,
  toArray
} from 'rxjs';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type { EntryFieldTypes } from 'contentful';

import { CONTENTFUL_CONFIG } from './contentful.config';

import {
  CONTENTFUL_CLIENT_FACTORY
} from './contentful-client.factory';

import { ContentfulService } from './contentful.service';

import {
  toRequestState
} from '../../shared/operators/request-state.operator';

import {
  getContentfulErrorMessage
} from './contentful.errors';

type TestContentSkeleton = {
  contentTypeId: 'testContent';

  fields: {
    titulo: EntryFieldTypes.Symbol;
    contenido: EntryFieldTypes.Text;
  };
};

describe('ContentfulService - SDK client', () => {

  let service: ContentfulService;

  const mocks = {
    createClient: vi.fn(),
    getEntries: vi.fn(),
    getEntry: vi.fn()
  };

  const config = {
    spaceId: 'test-space',
    accessToken: 'test-token',
    environmentId: 'master'
  };

  const mockEntry = {
    sys: {
      id: 'entry-001',
      type: 'Entry'
    },
    fields: {
      titulo: 'Contenido de prueba',
      contenido: 'Texto de prueba para Contentful.'
    }
  };

  const mockCollection = {
    sys: {
      type: 'Array'
    },
    total: 1,
    skip: 0,
    limit: 10,
    items: [mockEntry]
  };

  beforeEach(() => {

    mocks.createClient.mockReset();
    mocks.getEntries.mockReset();
    mocks.getEntry.mockReset();

    mocks.createClient.mockReturnValue({
      getEntries: mocks.getEntries,
      getEntry: mocks.getEntry
    });

    mocks.getEntries.mockResolvedValue(mockCollection);

    mocks.getEntry.mockResolvedValue(mockEntry);

    TestBed.configureTestingModule({
      providers: [
        ContentfulService
      ]
    });

    TestBed.overrideProvider(CONTENTFUL_CONFIG, {
      useValue: config
    });

    TestBed.overrideProvider(CONTENTFUL_CLIENT_FACTORY, {
      useValue: mocks.createClient
    });

    expect(
      TestBed.inject(CONTENTFUL_CONFIG)
    ).toBe(config);

    expect(
      TestBed.inject(CONTENTFUL_CLIENT_FACTORY)
    ).toBe(mocks.createClient);

    service = TestBed.inject(ContentfulService);
  });

  it('should not initialize the client during service creation', () => {

    expect(service).toBeTruthy();

    expect(mocks.createClient).not.toHaveBeenCalled();
  });

  it('should not initialize the client before subscription', () => {

    service.getEntries<TestContentSkeleton>({
      content_type: 'testContent'
    });

    expect(mocks.createClient).not.toHaveBeenCalled();

    expect(mocks.getEntries).not.toHaveBeenCalled();
  });

  it('should initialize the client with the configured values', async () => {

    await firstValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      })
    );

    expect(mocks.createClient).toHaveBeenCalledExactlyOnceWith({
      space: 'test-space',
      accessToken: 'test-token',
      environment: 'master'
    });
  });

  it('should resolve an entries promise', async () => {

    const result = await firstValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      })
    );

    expect(result).toEqual(mockCollection);

    expect(result.items[0].fields.titulo)
      .toBe('Contenido de prueba');
  });

  it('should forward the original query parameters', async () => {

    const query = {
      content_type: 'testContent' as const,
      limit: 10,
      skip: 20
    };

    await firstValueFrom(
      service.getEntries<TestContentSkeleton>(query)
    );

    expect(mocks.getEntries)
      .toHaveBeenCalledExactlyOnceWith(query);
  });

  it('should preserve pagination metadata', async () => {

    const response = {
      ...mockCollection,
      total: 25,
      skip: 10,
      limit: 10
    };

    mocks.getEntries.mockResolvedValue(response);

    const result = await firstValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent',
        skip: 10,
        limit: 10
      })
    );

    expect(result.total).toBe(25);

    expect(result.skip).toBe(10);

    expect(result.limit).toBe(10);

    expect(result.items).toEqual(response.items);
  });

  it('should resolve a single entry promise', async () => {

    const result = await firstValueFrom(
      service.getEntry<TestContentSkeleton>('entry-001')
    );

    expect(result).toEqual(mockEntry);

    expect(mocks.getEntry)
      .toHaveBeenCalledExactlyOnceWith('entry-001');
  });

  it('should propagate rejected entries promises', async () => {

    const error = new Error('Contentful API failure');

    mocks.getEntries.mockRejectedValue(error);

    await expect(
      firstValueFrom(
        service.getEntries<TestContentSkeleton>({
          content_type: 'testContent'
        })
      )
    ).rejects.toBe(error);
  });

  it('should propagate rejected entry promises', async () => {

    const error = new Error('Entry not found');

    mocks.getEntry.mockRejectedValue(error);

    await expect(
      firstValueFrom(
        service.getEntry<TestContentSkeleton>('entry-001')
      )
    ).rejects.toBe(error);
  });

  it('should reuse the same client for multiple queries', async () => {

    await firstValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      })
    );

    await firstValueFrom(
      service.getEntry<TestContentSkeleton>('entry-001')
    );

    expect(mocks.createClient).toHaveBeenCalledTimes(1);

    expect(mocks.getEntries).toHaveBeenCalledTimes(1);

    expect(mocks.getEntry).toHaveBeenCalledTimes(1);
  });

  it('should execute a new request for each subscription', async () => {

    const entries$ =
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      });

    expect(mocks.getEntries).not.toHaveBeenCalled();

    await firstValueFrom(entries$);

    await firstValueFrom(entries$);

    expect(mocks.createClient).toHaveBeenCalledTimes(1);

    expect(mocks.getEntries).toHaveBeenCalledTimes(2);
  });

  it('should emit the response once and complete', async () => {

    const emissions = await lastValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      }).pipe(
        toArray()
      )
    );

    expect(emissions).toEqual([mockCollection]);
  });

  it('should preserve an empty collection', async () => {

    const emptyCollection = {
      ...mockCollection,
      total: 0,
      items: []
    };

    mocks.getEntries.mockResolvedValue(emptyCollection);

    const result = await firstValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      })
    );

    expect(result.items).toEqual([]);

    expect(result.total).toBe(0);
  });

  it('should propagate synchronous SDK errors', async () => {

    const error = new Error('SDK execution failure');

    mocks.getEntries.mockImplementation(() => {
      throw error;
    });

    await expect(
      firstValueFrom(
        service.getEntries<TestContentSkeleton>({
          content_type: 'testContent'
        })
      )
    ).rejects.toBe(error);
  });

  it('should emit loading and success for a successful request', async () => {

    const states = await lastValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      }).pipe(
        toRequestState({
          isEmpty: response => response.items.length === 0,
          errorMessage: getContentfulErrorMessage
        }),
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'success',
        data: mockCollection
      }
    ]);
  });

  it('should emit loading and empty for an empty collection', async () => {

    mocks.getEntries.mockResolvedValue({
      ...mockCollection,
      total: 0,
      items: []
    });

    const states = await lastValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      }).pipe(
        toRequestState({
          isEmpty: response => response.items.length === 0,
          errorMessage: getContentfulErrorMessage
        }),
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

  it('should emit loading and a controlled error for a failed request', async () => {

    mocks.getEntries.mockRejectedValue({
      status: 503
    });

    const states = await lastValueFrom(
      service.getEntries<TestContentSkeleton>({
        content_type: 'testContent'
      }).pipe(
        toRequestState({
          isEmpty: response => response.items.length === 0,
          errorMessage: getContentfulErrorMessage
        }),
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'error',
        message: 'El servicio de contenidos presenta problemas temporales.'
      }
    ]);
  });

});
