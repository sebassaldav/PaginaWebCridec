
import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import type {
  NoticiaResumen
} from '../../models/noticia.model';

import { NoticiaCard } from './noticia-card';

const MOCK_NEWS: NoticiaResumen = {
  id: 'noticia-001',
  titular: 'Noticia de prueba',
  categoria: 'Institucional',
  resumen: 'Resumen de la noticia.',
  fechaPublicacion: '2026-12-16T10:00:00-05:00',
  imagenPrincipal: {
    id: 'asset-001',
    url: 'https://images.ctfassets.net/test/noticia.jpg',
    titulo: 'Imagen de prueba',
    descripcion: 'Descripción de la imagen',
    contentType: 'image/jpeg',
    ancho: 1920,
    alto: 1080
  }
};

describe('NoticiaCard', () => {

  let fixture: ComponentFixture<NoticiaCard>;

  let component: NoticiaCard;

  function root(): HTMLElement {

    return fixture.nativeElement as HTMLElement;
  }

  function setNews(
    changes: Partial<NoticiaResumen>
  ): void {

    fixture.componentRef.setInput('noticia', {
      ...MOCK_NEWS,
      ...changes
    });

    fixture.detectChanges();
  }

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [NoticiaCard]
    }).compileComponents();

    fixture = TestBed.createComponent(NoticiaCard);

    component = fixture.componentInstance;

    fixture.componentRef.setInput(
      'noticia',
      MOCK_NEWS
    );

    fixture.detectChanges();
  });

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should render the news title', () => {

    expect(
      root().querySelector('h3')?.textContent
    ).toContain('Noticia de prueba');
  });

  it('should render the news summary', () => {

    expect(
      root().querySelector('.news-body p')?.textContent
    ).toContain('Resumen de la noticia.');
  });

  it('should render the category', () => {

    expect(
      root().querySelector('.news-category')?.textContent
    ).toContain('Institucional');
  });

  it('should format the publication date in Spanish', () => {

    expect(
      root().querySelector('time')?.textContent
    ).toContain('16 de diciembre de 2026');
  });

  it('should use the Colombia timezone', () => {

    setNews({
      fechaPublicacion: '2026-12-17T02:00:00Z'
    });

    expect(
      component.fechaFormateada()
    ).toBe('16 de diciembre de 2026');
  });

  it('should handle invalid publication dates', () => {

    setNews({
      fechaPublicacion: 'invalid-date'
    });

    expect(
      component.fechaFormateada()
    ).toBe('Fecha no disponible');
  });

  it('should render an optimized image URL', () => {

    const image =
      root().querySelector('img');

    expect(image).not.toBeNull();

    const url = new URL(
      image!.getAttribute('src')!
    );

    expect(url.searchParams.get('w')).toBe('640');
    expect(url.searchParams.get('q')).toBe('80');
    expect(url.searchParams.get('fm')).toBe('webp');
  });

  it('should use lazy image loading', () => {

    expect(
      root().querySelector('img')
        ?.getAttribute('loading')
    ).toBe('lazy');
  });

  it('should use the image description as alt text', () => {

    expect(
      root().querySelector('img')
        ?.getAttribute('alt')
    ).toBe('Descripción de la imagen');
  });

  it('should use the image title when description is absent', () => {

    setNews({
      imagenPrincipal: {
        ...MOCK_NEWS.imagenPrincipal!,
        descripcion: ''
      }
    });

    expect(
      component.imagenAlt()
    ).toBe('Imagen de prueba');
  });

  it('should use the news title when image metadata is absent', () => {

    setNews({
      imagenPrincipal: {
        ...MOCK_NEWS.imagenPrincipal!,
        descripcion: '',
        titulo: ''
      }
    });

    expect(
      component.imagenAlt()
    ).toBe('Noticia de prueba');
  });

  it('should render a placeholder when the image is missing', () => {

    setNews({
      imagenPrincipal: null
    });

    expect(
      root().querySelector('img')
    ).toBeNull();

    expect(
      root().querySelector('.news-image-placeholder')
    ).not.toBeNull();
  });

  it('should not render non-image assets as images', () => {

    setNews({
      imagenPrincipal: {
        ...MOCK_NEWS.imagenPrincipal!,
        contentType: 'application/pdf'
      }
    });

    expect(
      root().querySelector('img')
    ).toBeNull();

    expect(
      root().querySelector('.news-image-placeholder')
    ).not.toBeNull();
  });

  it('should render a placeholder when image loading fails', () => {

    const image =
      root().querySelector('img')!;

    image.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(
      root().querySelector('img')
    ).toBeNull();

    expect(
      root().querySelector('.news-image-placeholder')
    ).not.toBeNull();
  });

  it('should render a new image after a previous image fails', () => {

    root().querySelector('img')!
      .dispatchEvent(new Event('error'));

    fixture.detectChanges();

    setNews({
      imagenPrincipal: {
        ...MOCK_NEWS.imagenPrincipal!,
        id: 'asset-002',
        url: 'https://images.ctfassets.net/test/otra.jpg'
      }
    });

    expect(
      root().querySelector('img')
    ).not.toBeNull();
  });

  it('should apply the territory category style', () => {

    setNews({
      categoria: 'Territorio'
    });

    expect(
      root().querySelector('.news-category')
        ?.classList.contains('category-territory')
    ).toBe(true);
  });

  it('should render new categories without code changes', () => {

    setNews({
      categoria: 'Nueva categoría'
    });

    expect(
      root().querySelector('.news-category')?.textContent
    ).toContain('Nueva categoría');
  });

  it('should emit the news identifier when read is clicked', () => {

    const listener = vi.fn();

    component.leerNoticia.subscribe(listener);

    root().querySelector<HTMLButtonElement>(
      '.news-link'
    )!.click();

    expect(listener).toHaveBeenCalledTimes(1);

    expect(listener).toHaveBeenCalledWith(
      'noticia-001'
    );
  });

  it('should render content as plain text', () => {

    setNews({
      resumen: '<strong>Texto de prueba</strong>'
    });

    const summary =
      root().querySelector('.news-body p');

    expect(summary?.textContent).toContain(
      '<strong>Texto de prueba</strong>'
    );

    expect(
      summary?.querySelector('strong')
    ).toBeNull();
  });


it.each([
  ['Gobierno Propio', 'category-government'],
  ['Institucional', 'category-institutional'],
  ['Salud', 'category-health'],
  ['Territorio', 'category-territory'],
  ['Actualidad', 'category-current'],
  ['Cultura', 'category-culture'],
  ['Educación', 'category-education'],
  ['Medio Ambiente', 'category-environment'],
  ['Derechos Humanos', 'category-human-rights'],
  ['Comunidad', 'category-community'],
  ['Mujer y Familia', 'category-women-family'],
  ['Juventud', 'category-youth'],
  ['Economía Propia', 'category-economy'],
  ['Deporte y Recreación', 'category-sports'],
  ['Convocatorias', 'category-announcements'],
  ['Nueva categoría', 'category-default']
])(
  'should apply the correct class for %s',
  (categoria, expectedClass) => {

    fixture.componentRef.setInput('noticia', {
      ...MOCK_NEWS,
      categoria
    });

    fixture.detectChanges();

    const categoryElement =
      fixture.nativeElement.querySelector(
        '.news-category'
      ) as HTMLElement;

    expect(categoryElement).not.toBeNull();

    expect(
      categoryElement.classList.contains(expectedClass)
    ).toBe(true);

    expect(
      categoryElement.textContent?.trim()
    ).toBe(categoria);
  }
);

it('should replace the category class when the news changes', () => {

  fixture.componentRef.setInput('noticia', {
    ...MOCK_NEWS,
    categoria: 'Cultura'
  });

  fixture.detectChanges();

  fixture.componentRef.setInput('noticia', {
    ...MOCK_NEWS,
    categoria: 'Salud'
  });

  fixture.detectChanges();

  const categoryElement =
    fixture.nativeElement.querySelector(
      '.news-category'
    ) as HTMLElement;

  expect(
    categoryElement.classList.contains('category-health')
  ).toBe(true);

  expect(
    categoryElement.classList.contains('category-culture')
  ).toBe(false);
});

});
