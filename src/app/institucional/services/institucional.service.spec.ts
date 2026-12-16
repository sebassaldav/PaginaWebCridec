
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

  it('should query the historia content type', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [],
    }),
  );

  await lastValueFrom(service.getHistoria());

  expect(getEntriesMock).toHaveBeenCalledExactlyOnceWith({
    content_type: 'historia',
    order: ['-sys.updatedAt', 'sys.id'],
    include: 1,
    limit: 1,
  });
});

it('should map historia content', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'historia-001',
          },
          fields: {
            contenido: 'Historia del CRIDEC.',
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state).toEqual({
    status: 'success',
    data: {
      id: 'historia-001',
      contenido: 'Historia del CRIDEC.',
      imagenes: [],
    },
  });
});

it('should emit loading and empty historia states', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [],
    }),
  );

  const states = await lastValueFrom(
    service.getHistoria().pipe(toArray()),
  );

  expect(states).toEqual([
    {
      status: 'loading',
    },
    {
      status: 'empty',
    },
  ]);
});

it('should preserve historia line breaks', async () => {
  const contenido =
    'Primer párrafo.\n\nSegundo párrafo.';

  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'historia-001',
          },
          fields: {
            contenido,
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data?.contenido).toBe(contenido);
  }
});

it('should map resolved historia images', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'historia-001',
          },
          fields: {
            contenido: 'Historia del CRIDEC.',
            imagenes: [
              {
                sys: {
                  id: 'imagen-001',
                },
                fields: {
                  title: 'Fotografía histórica',
                  description: 'Archivo del CRIDEC',
                  file: {
                    url: '//images.ctfassets.net/space/historia.jpg',
                    contentType: 'image/jpeg',
                    details: {
                      image: {
                        width: 1200,
                        height: 800,
                      },
                    },
                  },
                },
              },
            ],
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data?.imagenes).toHaveLength(1);

    expect(state.data?.imagenes[0]).toMatchObject({
      id: 'imagen-001',
      url: 'https://images.ctfassets.net/space/historia.jpg',
      contentType: 'image/jpeg',
    });
  }
});

it('should ignore unresolved historia assets', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'historia-001',
          },
          fields: {
            contenido: 'Historia del CRIDEC.',
            imagenes: [
              {
                sys: {
                  type: 'Link',
                  linkType: 'Asset',
                  id: 'unresolved-001',
                },
              },
            ],
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data?.imagenes).toEqual([]);
  }
});

it('should ignore non-image historia assets', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'historia-001',
          },
          fields: {
            contenido: 'Historia del CRIDEC.',
            imagenes: [
              {
                sys: {
                  id: 'documento-001',
                },
                fields: {
                  title: 'Documento',
                  file: {
                    url: '//assets.ctfassets.net/space/documento.pdf',
                    contentType: 'application/pdf',
                  },
                },
              },
            ],
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data?.imagenes).toEqual([]);
  }
});

it('should emit a controlled historia error', async () => {
  getEntriesMock.mockReturnValue(
    throwError(() => ({
      status: 503,
    })),
  );

  const state = await lastValueFrom(
    service.getHistoria(),
  );

  expect(state).toEqual({
    status: 'error',
    message:
      'El servicio de contenidos presenta problemas temporales.',
  });
});

it('should query principios with the configured order', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [],
    }),
  );

  await lastValueFrom(service.getPrincipios());

  expect(getEntriesMock).toHaveBeenCalledExactlyOnceWith({
    content_type: 'principios',
    order: ['fields.orden', 'sys.id'],
    include: 1,
    limit: 100,
  });
});

it('should map principio fields', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: 'Contenido de Unidad.',
            orden: 1,
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state).toEqual({
    status: 'success',
    data: [
      {
        id: 'principio-001',
        nombre: 'Unidad',
        contenido: 'Contenido de Unidad.',
        orden: 1,
        imagen: null,
      },
    ],
  });
});

it('should emit loading and empty principios states', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [],
    }),
  );

  const states = await lastValueFrom(
    service.getPrincipios().pipe(toArray()),
  );

  expect(states).toEqual([
    {
      status: 'loading',
    },
    {
      status: 'empty',
    },
  ]);
});

it('should map a resolved principio image', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: 'Contenido.',
            orden: 1,
            imagenPrincipio: {
              sys: {
                id: 'imagen-unidad',
              },
              fields: {
                title: 'Unidad',
                description: 'Fotografía de Unidad',
                file: {
                  url: '//images.ctfassets.net/space/unidad.jpg',
                  contentType: 'image/jpeg',
                  details: {
                    image: {
                      width: 1600,
                      height: 1200,
                    },
                  },
                },
              },
            },
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data[0].imagen).toMatchObject({
      id: 'imagen-unidad',
      url: 'https://images.ctfassets.net/space/unidad.jpg',
      contentType: 'image/jpeg',
      ancho: 1600,
      alto: 1200,
    });
  }
});

it('should handle unresolved principio images', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: 'Contenido.',
            orden: 1,
            imagenPrincipio: {
              sys: {
                type: 'Link',
                linkType: 'Asset',
                id: 'unresolved-image',
              },
            },
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data[0].imagen).toBeNull();
  }
});

it('should reject non-image principio assets', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: 'Contenido.',
            orden: 1,
            imagenPrincipio: {
              sys: {
                id: 'documento-001',
              },
              fields: {
                title: 'Documento',
                file: {
                  url: '//assets.ctfassets.net/space/documento.pdf',
                  contentType: 'application/pdf',
                },
              },
            },
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data[0].imagen).toBeNull();
  }
});

it('should preserve principio content line breaks', async () => {
  const contenido =
    'Primer párrafo.\n\nSegundo párrafo.';

  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: contenido,
            orden: 1,
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(state.data[0].contenido).toBe(contenido);
  }
});

it('should preserve the order returned by Contentful', async () => {
  getEntriesMock.mockReturnValue(
    of({
      items: [
        {
          sys: {
            id: 'principio-001',
          },
          fields: {
            nombrePrincipio: 'Unidad',
            contenidoPrincipio: 'Contenido.',
            orden: 1,
          },
        },
        {
          sys: {
            id: 'principio-002',
          },
          fields: {
            nombrePrincipio: 'Territorio',
            contenidoPrincipio: 'Contenido.',
            orden: 2,
          },
        },
      ],
    }),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state.status).toBe('success');

  if (state.status === 'success') {
    expect(
      state.data.map((principio) => principio.nombre),
    ).toEqual([
      'Unidad',
      'Territorio',
    ]);
  }
});

it('should emit a controlled principios error', async () => {
  getEntriesMock.mockReturnValue(
    throwError(() => ({
      status: 503,
    })),
  );

  const state = await lastValueFrom(
    service.getPrincipios(),
  );

  expect(state).toEqual({
    status: 'error',
    message:
      'El servicio de contenidos presenta problemas temporales.',
  });
});
});
