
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

import { NoticiasService } from './noticias.service';

const MOCK_ASSET = {
  sys: {
    id: 'asset-001',
    type: 'Asset'
  },
  fields: {
    title: 'Imagen de noticia',
    description: 'Descripción de la imagen',
    file: {
      url: '//images.ctfassets.net/test/noticia.jpg',
      fileName: 'noticia.jpg',
      contentType: 'image/jpeg',
      details: {
        size: 102400,
        image: {
          width: 1920,
          height: 1080
        }
      }
    }
  }
};

function createNewsEntry(
  id = 'noticia-001'
) {

  return {
    sys: {
      id,
      type: 'Entry',
      contentType: {
        sys: {
          id: 'noticias'
        }
      }
    },
    fields: {
      titularNoticia: 'Noticia de prueba',
      imagenPrincipal: MOCK_ASSET,
      categoria: 'Institucional',
      resumen: 'Resumen de la noticia.',
      fechaPublicacion: '2026-12-16T10:00:00Z',
      contenido: 'Primer párrafo.\n\nSegundo párrafo.',
      multimedia: [MOCK_ASSET]
    }
  };
}

function createCollection(
  items = [createNewsEntry()],
  total = items.length,
  skip = 0,
  limit = 9
) {

  return {
    items,
    total,
    skip,
    limit
  };
}

describe('NoticiasService', () => {

  let service: NoticiasService;

  const contentfulMock = {
    getEntries: vi.fn(),
    getEntry: vi.fn()
  };

  beforeEach(() => {

    vi.resetAllMocks();

    contentfulMock.getEntries.mockReturnValue(
      of(createCollection())
    );

    contentfulMock.getEntry.mockReturnValue(
      of(createNewsEntry())
    );

    TestBed.configureTestingModule({
      providers: [
        NoticiasService,
        {
          provide: ContentfulService,
          useValue: contentfulMock
        }
      ]
    });

    service = TestBed.inject(NoticiasService);
  });

  it('should create the service', () => {

    expect(service).toBeTruthy();
  });

  describe('getLatestNews', () => {

    it('should request the latest three news entries', async () => {

      await lastValueFrom(
        service.getLatestNews()
      );

      expect(
        contentfulMock.getEntries
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          content_type: 'noticias',
          skip: 0,
          limit: 3,
          include: 1,
          order: [
            '-fields.fechaPublicacion',
            'sys.id'
          ]
        })
      );
    });

    it('should request only summary fields', async () => {

      await lastValueFrom(
        service.getLatestNews()
      );

      const query =
        contentfulMock.getEntries.mock.calls[0][0];

      expect(query.select).toEqual([
        'sys.id',
        'fields.titularNoticia',
        'fields.imagenPrincipal',
        'fields.categoria',
        'fields.resumen',
        'fields.fechaPublicacion'
      ]);

      expect(query.select).not.toContain(
        'fields.contenido'
      );

      expect(query.select).not.toContain(
        'fields.multimedia'
      );
    });

    it('should emit loading and mapped news summaries', async () => {

      const states = await lastValueFrom(
        service.getLatestNews().pipe(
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
              id: 'noticia-001',
              titular: 'Noticia de prueba',
              categoria: 'Institucional',
              resumen: 'Resumen de la noticia.',
              fechaPublicacion: '2026-12-16T10:00:00Z',
              imagenPrincipal: {
                id: 'asset-001',
                url: 'https://images.ctfassets.net/test/noticia.jpg',
                titulo: 'Imagen de noticia',
                descripcion: 'Descripción de la imagen',
                contentType: 'image/jpeg',
                ancho: 1920,
                alto: 1080
              }
            }
          ]
        }
      ]);
    });

    it('should emit empty when no news exists', async () => {

      contentfulMock.getEntries.mockReturnValue(
        of(createCollection([]))
      );

      const result = await lastValueFrom(
        service.getLatestNews()
      );

      expect(result).toEqual({
        status: 'empty'
      });
    });

    it('should handle Contentful configuration errors', async () => {

      contentfulMock.getEntries.mockReturnValue(
        throwError(() =>
          new ContentfulConfigurationError(
            'Missing configuration'
          )
        )
      );

      const result = await lastValueFrom(
        service.getLatestNews()
      );

      expect(result).toEqual({
        status: 'error',
        message: 'El servicio de contenidos no está disponible.'
      });
    });
  });

  describe('getNewsPage', () => {

    it('should request the first page with default values', async () => {

      await lastValueFrom(
        service.getNewsPage()
      );

      expect(
        contentfulMock.getEntries
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          limit: 9
        })
      );
    });

    it('should calculate the correct pagination offset', async () => {

      await lastValueFrom(
        service.getNewsPage(2, 9)
      );

      expect(
        contentfulMock.getEntries
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 18,
          limit: 9
        })
      );
    });

    it('should preserve pagination metadata', async () => {

      contentfulMock.getEntries.mockReturnValue(
        of(
          createCollection(
            [createNewsEntry()],
            25,
            18,
            9
          )
        )
      );

      const result = await lastValueFrom(
        service.getNewsPage(2, 9)
      );

      expect(result).toEqual({
        status: 'success',
        data: {
          items: [
            expect.objectContaining({
              id: 'noticia-001'
            })
          ],
          total: 25,
          skip: 18,
          limit: 9
        }
      });
    });

    it('should emit empty when the total is zero', async () => {

      contentfulMock.getEntries.mockReturnValue(
        of(createCollection([], 0))
      );

      const result = await lastValueFrom(
        service.getNewsPage()
      );

      expect(result).toEqual({
        status: 'empty'
      });
    });

    it('should preserve an empty page when other news exists', async () => {

      contentfulMock.getEntries.mockReturnValue(
        of(createCollection([], 10, 18, 9))
      );

      const result = await lastValueFrom(
        service.getNewsPage(2, 9)
      );

      expect(result).toEqual({
        status: 'success',
        data: {
          items: [],
          total: 10,
          skip: 18,
          limit: 9
        }
      });
    });

    it('should reject invalid pagination without calling Contentful', async () => {

      const invalidCases = [
        [-1, 9],
        [1.5, 9],
        [0, 0],
        [0, 101],
        [0, 2.5],
        [Number.NaN, 9],
        [0, Number.POSITIVE_INFINITY],
        [Number.MAX_SAFE_INTEGER, 100]
      ];

      for (const [pageIndex, pageSize] of invalidCases) {

        const result = await lastValueFrom(
          service.getNewsPage(
            pageIndex,
            pageSize
          )
        );

        expect(result.status).toBe('error');
      }

      expect(
        contentfulMock.getEntries
      ).not.toHaveBeenCalled();
    });

    it('should handle temporary Contentful errors', async () => {

      contentfulMock.getEntries.mockReturnValue(
        throwError(() => ({
          status: 503
        }))
      );

      const result = await lastValueFrom(
        service.getNewsPage()
      );

      expect(result).toEqual({
        status: 'error',
        message: 'El servicio de contenidos presenta problemas temporales.'
      });
    });
  });

  describe('getNewsDetail', () => {

    it('should request the specified entry', async () => {

      await lastValueFrom(
        service.getNewsDetail('noticia-001')
      );

      expect(
        contentfulMock.getEntry
      ).toHaveBeenCalledWith('noticia-001');

      expect(
        contentfulMock.getEntries
      ).not.toHaveBeenCalled();
    });

    it('should map the complete news content', async () => {

      const states = await lastValueFrom(
        service.getNewsDetail('noticia-001').pipe(
          toArray()
        )
      );

      expect(states).toEqual([
        {
          status: 'loading'
        },
        {
          status: 'success',
          data: expect.objectContaining({
            id: 'noticia-001',
            titular: 'Noticia de prueba',
            contenido: 'Primer párrafo.\n\nSegundo párrafo.',
            multimedia: [
              expect.objectContaining({
                id: 'asset-001',
                url: 'https://images.ctfassets.net/test/noticia.jpg'
              })
            ]
          })
        }
      ]);
    });

    it('should return an empty multimedia array when absent', async () => {

      const entry = createNewsEntry();

      contentfulMock.getEntry.mockReturnValue(
        of({
          ...entry,
          fields: {
            ...entry.fields,
            multimedia: undefined
          }
        })
      );

      const result = await lastValueFrom(
        service.getNewsDetail('noticia-001')
      );

      expect(result).toEqual({
        status: 'success',
        data: expect.objectContaining({
          multimedia: []
        })
      });
    });

    it('should handle an unresolved main image', async () => {

      const entry = createNewsEntry();

      contentfulMock.getEntry.mockReturnValue(
        of({
          ...entry,
          fields: {
            ...entry.fields,
            imagenPrincipal: {
              sys: {
                id: 'missing-asset',
                type: 'Link',
                linkType: 'Asset'
              }
            }
          }
        })
      );

      const result = await lastValueFrom(
        service.getNewsDetail('noticia-001')
      );

      expect(result).toEqual({
        status: 'success',
        data: expect.objectContaining({
          imagenPrincipal: null
        })
      });
    });

    it('should reject an empty entry identifier', async () => {

      const result = await lastValueFrom(
        service.getNewsDetail('   ')
      );

      expect(result.status).toBe('error');

      expect(
        contentfulMock.getEntry
      ).not.toHaveBeenCalled();
    });

    it('should reject entries from other content types', async () => {

      const entry = createNewsEntry();

      contentfulMock.getEntry.mockReturnValue(
        of({
          ...entry,
          sys: {
            ...entry.sys,
            contentType: {
              sys: {
                id: 'historia'
              }
            }
          }
        })
      );

      const result = await lastValueFrom(
        service.getNewsDetail('noticia-001')
      );

      expect(result.status).toBe('error');
    });

    it('should handle a news entry that no longer exists', async () => {

      contentfulMock.getEntry.mockReturnValue(
        throwError(() => ({
          status: 404
        }))
      );

      const result = await lastValueFrom(
        service.getNewsDetail('noticia-001')
      );

      expect(result).toEqual({
        status: 'error',
        message: 'La información solicitada no está disponible.'
      });
    });
  });
});
