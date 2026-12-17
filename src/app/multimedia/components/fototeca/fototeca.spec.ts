import { ComponentFixture, TestBed } from '@angular/core/testing';

import { describe, beforeEach, expect, it, vi } from 'vitest';

import { BehaviorSubject, of } from 'rxjs';

import { Fototeca } from './fototeca';

import { FototecaService } from '../../services/fototeca.service';

import { Fotografia } from '../../models/fotografia.model';

import { RequestState } from '../../../shared/models/request-state.model';

import { PaginatedResult } from '../../../shared/models/paginated-result.model';

describe('Fototeca', () => {
  let fixture: ComponentFixture<Fototeca>;

  let component: Fototeca;

  let state$: BehaviorSubject<RequestState<PaginatedResult<Fotografia>>>;

  const getFotografias = vi.fn();

  const fotografia: Fotografia = {
    id: 'photo-1',
    nombreActividad: 'Encuentro comunitario',
    descripcion: 'Registro de la actividad.',
    autor: 'CRIDEC',
    imagen: {
      id: 'asset-1',
      url: 'https://images.ctfassets.net/space/photo.jpg',
      titulo: 'Fotografía institucional',
      descripcion: 'Descripción alternativa',
      contentType: 'image/jpeg',
      ancho: 1600,
      alto: 1200,
    },
  };

  const fotografias: readonly Fotografia[] = [
    fotografia,

    {
      ...fotografia,
      id: 'photo-2',
      nombreActividad: 'Jornada de formación',
      autor: null,
    },
  ];

  function createSuccess(
    items: readonly Fotografia[] = fotografias,
    total = 20,
    skip = 0,
    limit = 9,
  ): RequestState<PaginatedResult<Fotografia>> {
    return {
      status: 'success',
      data: {
        items,
        total,
        skip,
        limit,
      },
    };
  }

  function query<T extends HTMLElement>(selector: string): T | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function queryAll<T extends HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  beforeEach(async () => {
    state$ = new BehaviorSubject<RequestState<PaginatedResult<Fotografia>>>(createSuccess());

    getFotografias.mockReset();

    getFotografias.mockReturnValue(state$.asObservable());

    await TestBed.configureTestingModule({
      imports: [Fototeca],
    })
      .overrideProvider(FototecaService, {
        useValue: { getFotografias },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Fototeca);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request the first page by default', () => {
    expect(getFotografias).toHaveBeenCalledWith(0, 9);

    expect(getFotografias).toHaveBeenCalledTimes(1);
  });

  it('should render photography cards', () => {
    expect(queryAll('.photo-card')).toHaveLength(2);
  });

  it('should display the activity name', () => {
    expect(query('.photo-body h3')?.textContent).toContain(fotografia.nombreActividad);
  });

  it('should display the description', () => {
    expect(query('.photo-description')?.textContent).toContain(fotografia.descripcion);
  });

  it('should display the author when available', () => {
    expect(query('.photo-author')?.textContent).toContain('CRIDEC');
  });

  it('should omit the author when unavailable', () => {
    expect(queryAll('.photo-author')).toHaveLength(1);
  });

  it('should optimize Contentful images', () => {
    expect(query('img')?.getAttribute('src')).toBe(`${fotografia.imagen!.url}?w=800&q=85&fm=webp`);
  });

  it('should use the image description as alt text', () => {
    expect(query('img')?.getAttribute('alt')).toBe('Descripción alternativa');
  });

  it('should use the image title as fallback alt text', () => {
    expect(
      component.getImageAlt({
        ...fotografia,
        imagen: {
          ...fotografia.imagen!,
          descripcion: '',
        },
      }),
    ).toBe('Fotografía institucional');
  });

  it('should use the activity name as final alt fallback', () => {
    expect(
      component.getImageAlt({
        ...fotografia,
        imagen: null,
      }),
    ).toBe(fotografia.nombreActividad);
  });

  it('should link to the original image', () => {
    const link = query<HTMLAnchorElement>('.photo-image a');

    expect(link?.getAttribute('href')).toBe(fotografia.imagen!.url);

    expect(link?.getAttribute('target')).toBe('_blank');
  });

  it('should lazy load photographs', () => {
    expect(query('img')?.getAttribute('loading')).toBe('lazy');
  });

  it('should show a placeholder for missing images', () => {
    state$.next(
      createSuccess([
        {
          ...fotografia,
          imagen: null,
        },
      ]),
    );

    fixture.detectChanges();

    expect(query('.photo-placeholder')).not.toBeNull();

    expect(query('img')).toBeNull();
  });

  it('should reject non-image assets', () => {
    expect(
      component.getImageUrl({
        ...fotografia,
        imagen: {
          ...fotografia.imagen!,
          contentType: 'application/pdf',
        },
      }),
    ).toBeNull();
  });

  it('should handle image loading errors', () => {
    query('img')?.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(query('.photo-placeholder')).not.toBeNull();
  });

  it('should update the total photographs', () => {
    expect(component.totalFotografias()).toBe(20);
  });

  it('should render the paginator', () => {
    expect(query('mat-paginator')).not.toBeNull();
  });

  it('should request another page', () => {
    component.onPageChange({
      pageIndex: 1,
      pageSize: 9,
      length: 20,
      previousPageIndex: 0,
    });

    expect(getFotografias).toHaveBeenLastCalledWith(1, 9);

    expect(component.pageIndex()).toBe(1);
  });

  it('should reset the page when changing page size', () => {
    component.onPageChange({
      pageIndex: 2,
      pageSize: 6,
      length: 20,
    });

    expect(getFotografias).toHaveBeenLastCalledWith(0, 6);

    expect(component.pageIndex()).toBe(0);

    expect(component.pageSize()).toBe(6);
  });

  it('should avoid duplicate pagination requests', () => {
    component.onPageChange({
      pageIndex: 0,
      pageSize: 9,
      length: 20,
    });

    expect(getFotografias).toHaveBeenCalledTimes(1);
  });

  it('should recover from an out-of-range page', () => {
    getFotografias.mockImplementation((pageIndex: number) => {
      if (pageIndex === 2) {
        return of(createSuccess([], 10, 18, 9));
      }

      return of(createSuccess([fotografia], 10, 9, 9));
    });

    component.onPageChange({
      pageIndex: 2,
      pageSize: 9,
      length: 20,
    });

    fixture.detectChanges();

    expect(component.pageIndex()).toBe(1);

    expect(getFotografias).toHaveBeenLastCalledWith(1, 9);
  });

  it('should show the loading state', () => {
    state$.next({ status: 'loading' });

    fixture.detectChanges();

    expect(query('[role="status"]')?.textContent).toContain('Cargando fotografías');
  });

  it('should show the empty state', () => {
    state$.next({ status: 'empty' });

    fixture.detectChanges();

    expect(query('[role="status"]')?.textContent).toContain('No hay fotografías');

    expect(component.totalFotografias()).toBe(0);

    expect(query('mat-paginator')).toBeNull();
  });

  it('should show an error message', () => {
    state$.next({
      status: 'error',
      message: 'Error de prueba',
    });

    fixture.detectChanges();

    expect(query('[role="alert"]')?.textContent).toContain('Error de prueba');
  });

  it('should retry the current page', () => {
    state$.next({
      status: 'error',
      message: 'Error de prueba',
    });

    fixture.detectChanges();

    query<HTMLButtonElement>('.retry-button')?.click();

    expect(getFotografias).toHaveBeenCalledTimes(2);

    expect(getFotografias).toHaveBeenLastCalledWith(0, 9);
  });

  it('should clear failed images on retry', () => {
    const url = component.getImageUrl(fotografia)!;

    component.onImageError(url);

    expect(component.getImageUrl(fotografia)).toBeNull();

    component.retry();

    expect(component.getImageUrl(fotografia)).toBe(url);
  });
});
