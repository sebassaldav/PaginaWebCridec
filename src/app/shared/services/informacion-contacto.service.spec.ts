import { TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { firstValueFrom, of, throwError, toArray } from 'rxjs';

import { ContentfulService } from '../../core/contentful/contentful.service';

import { InformacionContactoService } from './informacion-contacto.service';

describe('InformacionContactoService', () => {
  let service: InformacionContactoService;

  const getEntries = vi.fn();

  const fields = {
    nombreInstitucional: 'Consejo Regional Indígena de Caldas',
    direccion: 'Vía Riosucio - Bonafont',
    telefono: '+57 312 722 7662',
    correosElectronicos: ['contacto@example.com', 'administracion@example.com'],
    horarioAtencion: 'Lunes a viernes',
    ubicacion: {
      lat: 5.42,
      lon: -75.7,
    },
    urlFacebook: 'https://www.facebook.com/CRIDEC',
    urlInstagram: 'https://www.instagram.com/cridec_caldas',
    urlX: 'https://x.com/CRIDEC_caldas',
    urlYoutube: 'https://www.youtube.com/@cridec',
  };

  function createEntry(overrides: Record<string, unknown> = {}) {
    return {
      sys: {
        id: 'contacto-1',
      },
      fields: {
        ...fields,
        ...overrides,
      },
    };
  }

  function mockResponse(items: readonly unknown[] = [createEntry()]): void {
    getEntries.mockReturnValue(
      of({
        items,
        total: items.length,
        skip: 0,
        limit: 1,
      }),
    );
  }

  beforeEach(() => {
    getEntries.mockReset();

    mockResponse();

    TestBed.configureTestingModule({});

    TestBed.overrideProvider(ContentfulService, {
      useValue: {
        getEntries,
      },
    });

    service = TestBed.inject(InformacionContactoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not query Contentful before subscription', () => {
    service.getInformacionContacto();

    expect(getEntries).not.toHaveBeenCalled();
  });

  it('should query the correct content type', async () => {
    await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(getEntries).toHaveBeenCalledWith({
      content_type: 'informacionContacto',
      order: ['-sys.updatedAt', 'sys.id'],
      include: 0,
      limit: 1,
    });
  });

  it('should emit loading and success states', async () => {
    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states.map((state) => state.status)).toEqual(['loading', 'success']);
  });

  it('should map institutional contact information', async () => {
    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        id: 'contacto-1',
        nombreInstitucional: fields.nombreInstitucional,
        direccion: fields.direccion,
        telefono: fields.telefono,
        telefonoEnlace: '+573127227662',
        correosElectronicos: fields.correosElectronicos,
        horarioAtencion: fields.horarioAtencion,
        ubicacion: fields.ubicacion,
      },
    });
  });

  it('should map all configured social networks', async () => {
    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        redesSociales: [
          {
            tipo: 'facebook',
            nombre: 'Facebook',
            url: fields.urlFacebook,
            icono: 'bi-facebook',
          },
          {
            tipo: 'instagram',
            nombre: 'Instagram',
            url: fields.urlInstagram,
            icono: 'bi-instagram',
          },
          {
            tipo: 'x',
            nombre: 'X',
            url: fields.urlX,
            icono: 'bi-twitter-x',
          },
          {
            tipo: 'youtube',
            nombre: 'YouTube',
            url: fields.urlYoutube,
            icono: 'bi-youtube',
          },
        ],
      },
    });
  });

  it('should handle missing optional fields', async () => {
    mockResponse([
      createEntry({
        correosElectronicos: undefined,
        horarioAtencion: undefined,
        ubicacion: undefined,
        urlFacebook: undefined,
        urlInstagram: undefined,
        urlX: undefined,
        urlYoutube: undefined,
      }),
    ]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        correosElectronicos: [],
        horarioAtencion: null,
        ubicacion: null,
        redesSociales: [],
      },
    });
  });

  it('should remove invalid social networks', async () => {
    mockResponse([
      createEntry({
        urlFacebook: 'https://example.com',
        urlInstagram: '',
        urlX: undefined,
      }),
    ]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        redesSociales: [
          {
            tipo: 'youtube',
          },
        ],
      },
    });
  });

  it('should normalize email addresses', async () => {
    mockResponse([
      createEntry({
        correosElectronicos: [' contacto@example.com ', 'contacto@example.com', 'invalid'],
      }),
    ]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        correosElectronicos: ['contacto@example.com'],
      },
    });
  });

  it('should preserve a phone without a valid call link', async () => {
    mockResponse([
      createEntry({
        telefono: '3127227662 ext 123',
      }),
    ]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        telefono: '3127227662 ext 123',
        telefonoEnlace: null,
      },
    });
  });

  it('should discard invalid coordinates', async () => {
    mockResponse([
      createEntry({
        ubicacion: {
          lat: 100,
          lon: 0,
        },
      }),
    ]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'success',
      data: {
        ubicacion: null,
      },
    });
  });

  it('should emit an empty state without entries', async () => {
    mockResponse([]);

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states).toEqual([
      {
        status: 'loading',
      },
      {
        status: 'empty',
      },
    ]);
  });

  it('should emit an error state when Contentful fails', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 503,
      })),
    );

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states).toEqual([
      {
        status: 'loading',
      },
      {
        status: 'error',
        message: 'El servicio de contenidos presenta problemas temporales.',
      },
    ]);
  });

  it('should handle synchronous errors', async () => {
    getEntries.mockImplementation(() => {
      throw new Error('Unexpected error');
    });

    const states = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(states[1]).toMatchObject({
      status: 'error',
    });
  });

  it('should share the same observable', () => {
    expect(service.getInformacionContacto()).toBe(service.getInformacionContacto());
  });

  it('should query Contentful only once for multiple subscribers', async () => {
    const first = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    const second = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(getEntries).toHaveBeenCalledTimes(1);

    expect(second).toEqual([first[1]]);
  });

  it('should share empty states between subscribers', async () => {
    mockResponse([]);

    await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    const second = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(getEntries).toHaveBeenCalledTimes(1);

    expect(second).toEqual([
      {
        status: 'empty',
      },
    ]);
  });

  it('should share error states between subscribers', async () => {
    getEntries.mockReturnValue(
      throwError(() => ({
        status: 503,
      })),
    );

    await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    const second = await firstValueFrom(service.getInformacionContacto().pipe(toArray()));

    expect(getEntries).toHaveBeenCalledTimes(1);

    expect(second).toEqual([
      {
        status: 'error',
        message: 'El servicio de contenidos presenta problemas temporales.',
      },
    ]);
  });
});
