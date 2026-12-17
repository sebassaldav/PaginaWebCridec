import { InformacionContactoService } from './shared/services/informacion-contacto.service';

import { InformacionContacto } from './shared/models/informacion-contacto.model';

import { RequestState } from './shared/models/request-state.model';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { defer, of, throwError } from 'rxjs';

import { App } from './app';

import { ContentfulService } from './core/contentful/contentful.service';

describe('App', () => {
  let fixture: ComponentFixture<App>;

  const getEntriesMock = vi.fn();

  const requestMock = vi.fn();

  const logoUrl = 'https://images.ctfassets.net/space/logo.png';

  const asset = {
    sys: {
      id: 'logo-asset-1',

      type: 'Asset',
    },

    fields: {
      title: 'Logo CRIDEC',

      description: 'Logo institucional',

      file: {
        url: '//images.ctfassets.net/space/logo.png',

        contentType: 'image/png',

        details: {
          size: 100000,

          image: {
            width: 800,

            height: 400,
          },
        },
      },
    },
  };

  const response = {
    items: [
      {
        sys: {
          id: 'logo-entry-1',
        },

        fields: {
          logo: asset,
        },
      },
    ],

    total: 1,

    skip: 0,

    limit: 1,
  };

  function query<T extends HTMLElement>(selector: string): T | null {
    return (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
  }

  async function createApp(): Promise<void> {
    fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  }

  beforeEach(async () => {

  getEntriesMock.mockReset();

  requestMock.mockReset();

  getEntriesMock.mockReturnValue(
    defer(() => {

      requestMock();

      return of(response);

    })
  );

  TestBed.configureTestingModule({
    imports: [
      App
    ],
    providers: [
      provideRouter([])
    ]
  });

  // Mock de Contentful para las pruebas del logo.

  TestBed.overrideProvider(
    ContentfulService,
    {
      useValue: {
        getEntries: getEntriesMock
      }
    }
  );

  // Mock independiente para la información de contacto.

  TestBed.overrideProvider(
    InformacionContactoService,
    {
      useValue: {
        getInformacionContacto: () =>
          of<RequestState<InformacionContacto | null>>({
            status: 'empty'
          })
      }
    }
  );

  await TestBed.compileComponents();

});
  // ========================================
  // ESTRUCTURA GENERAL DE LA APLICACIÓN
  // ========================================

  it('should create the app', async () => {
    await createApp();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the navbar', async () => {
    await createApp();

    expect(query('app-navbar')).not.toBeNull();
  });

  it('should render the router outlet', async () => {
    await createApp();

    expect(query('router-outlet')).not.toBeNull();
  });

  it('should render the footer', async () => {
    await createApp();

    expect(query('app-footer')).not.toBeNull();
  });

  // ========================================
  // INTEGRACIÓN DEL LOGO
  // ========================================

  it('should render the institutional logo in both navbar and footer', async () => {
    await createApp();

    expect(query('app-navbar app-logo-institucional')).not.toBeNull();

    expect(query('app-footer app-logo-institucional')).not.toBeNull();
  });

  it('should render the same optimized logo URL in navbar and footer', async () => {
    await createApp();

    const navbarLogo = query<HTMLImageElement>('app-navbar .institutional-logo');

    const footerLogo = query<HTMLImageElement>('app-footer .institutional-logo');

    expect(navbarLogo).not.toBeNull();

    expect(footerLogo).not.toBeNull();

    expect(navbarLogo?.getAttribute('src')).toBe(`${logoUrl}?w=360&h=240&q=95&fm=webp`);

    expect(footerLogo?.getAttribute('src')).toBe(`${logoUrl}?w=360&h=240&q=95&fm=webp`);
  });

  // ========================================
  // CONSULTA COMPARTIDA
  // ========================================

  it('should query Contentful only once for the shared logo', async () => {
    await createApp();

    expect(getEntriesMock).toHaveBeenCalledExactlyOnceWith({
      content_type: 'logo',

      order: ['-sys.updatedAt', 'sys.id'],

      include: 1,

      limit: 1,
    });

    expect(requestMock).toHaveBeenCalledTimes(1);
  });

  it('should not repeat the Contentful request during change detection', async () => {
    await createApp();

    fixture.detectChanges();

    fixture.detectChanges();

    await fixture.whenStable();

    expect(getEntriesMock).toHaveBeenCalledTimes(1);

    expect(requestMock).toHaveBeenCalledTimes(1);
  });

  // ========================================
  // RESILIENCIA DE LA APLICACIÓN
  // ========================================

  it('should preserve the application layout when no logo exists', async () => {
    getEntriesMock.mockReturnValue(
      of({
        items: [],

        total: 0,

        skip: 0,

        limit: 1,
      }),
    );

    await createApp();

    expect(query('app-navbar')).not.toBeNull();

    expect(query('router-outlet')).not.toBeNull();

    expect(query('app-footer')).not.toBeNull();

    expect(query('app-navbar .institutional-logo')).toBeNull();

    expect(query('app-footer .institutional-logo')).toBeNull();
  });

  it('should preserve the application layout when Contentful fails', async () => {
    getEntriesMock.mockReturnValue(
      throwError(() => ({
        status: 503,
      })),
    );

    await createApp();

    expect(fixture.componentInstance).toBeTruthy();

    expect(query('app-navbar')).not.toBeNull();

    expect(query('router-outlet')).not.toBeNull();

    expect(query('app-footer')).not.toBeNull();

    expect(query('app-navbar .institutional-logo')).toBeNull();

    expect(query('app-footer .institutional-logo')).toBeNull();
  });

  it('should share the failed request without issuing duplicate requests', async () => {
    getEntriesMock.mockReturnValue(
      defer(() => {
        requestMock();

        return throwError(() => ({
          status: 503,
        }));
      }),
    );

    await createApp();

    expect(getEntriesMock).toHaveBeenCalledTimes(1);

    expect(requestMock).toHaveBeenCalledTimes(1);
  });
});
