import { ComponentFixture, TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it } from 'vitest';

import { RedesSociales } from './redes-sociales';

import { RedSocial } from '../../models/informacion-contacto.model';

describe('RedesSociales', () => {
  let fixture: ComponentFixture<RedesSociales>;
  let component: RedesSociales;

  const redes: readonly RedSocial[] = [
    {
      tipo: 'facebook',
      nombre: 'Facebook',
      url: 'https://www.facebook.com/cridec',
      icono: 'bi-facebook',
    },
    {
      tipo: 'instagram',
      nombre: 'Instagram',
      url: 'https://www.instagram.com/cridec_caldas',
      icono: 'bi-instagram',
    },
    {
      tipo: 'x',
      nombre: 'X',
      url: 'https://x.com/CRIDEC_caldas',
      icono: 'bi-twitter-x',
    },
    {
      tipo: 'youtube',
      nombre: 'YouTube',
      url: 'https://www.youtube.com/@cridec',
      icono: 'bi-youtube',
    },
  ];

  function query<T extends HTMLElement>(selector: string): T | null {
    return (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
  }

  function getLinks(): HTMLAnchorElement[] {
    return Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.red-social'),
    );
  }

  function setRedes(values: readonly RedSocial[]): void {
    fixture.componentRef.setInput('redes', values);

    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RedesSociales],
    }).compileComponents();

    fixture = TestBed.createComponent(RedesSociales);

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should use an empty list by default', () => {
    expect(component.redes()).toEqual([]);
  });

  it('should use contacto variant by default', () => {
    expect(component.variante()).toBe('contacto');
  });

  it('should not render navigation when empty', () => {
    expect(query('.redes-sociales')).toBeNull();
  });

  it('should not render links when empty', () => {
    expect(getLinks()).toHaveLength(0);
  });

  it('should render all provided social networks', () => {
    setRedes(redes);

    expect(getLinks()).toHaveLength(4);
  });

  it('should preserve the provided order', () => {
    setRedes(redes);

    expect(getLinks().map((link) => link.title)).toEqual(['Facebook', 'Instagram', 'X', 'YouTube']);
  });

  it('should render the correct URLs', () => {
    setRedes(redes);

    expect(getLinks().map((link) => link.getAttribute('href'))).toEqual(
      redes.map((red) => red.url),
    );
  });

  it('should open links in a new tab', () => {
    setRedes(redes);

    for (const link of getLinks()) {
      expect(link.target).toBe('_blank');
    }
  });

  it('should protect external links', () => {
    setRedes(redes);

    for (const link of getLinks()) {
      expect(link.relList.contains('noopener')).toBe(true);

      expect(link.relList.contains('noreferrer')).toBe(true);
    }
  });

  it('should render accessible link names', () => {
    setRedes(redes);

    getLinks().forEach((link, index) => {
      expect(link.getAttribute('aria-label')).toContain(redes[index].nombre);
    });
  });

  it('should render an accessible navigation label', () => {
    setRedes(redes);

    expect(query('nav')?.getAttribute('aria-label')).toBe('Redes sociales institucionales');
  });

  it('should render the correct icon classes', () => {
    setRedes(redes);

    getLinks().forEach((link, index) => {
      const icon = link.querySelector('i');

      expect(icon?.classList.contains('bi')).toBe(true);

      expect(icon?.classList.contains(redes[index].icono)).toBe(true);
    });
  });

  it('should hide decorative icons from assistive technology', () => {
    setRedes(redes);

    for (const link of getLinks()) {
      expect(link.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should render only the available networks', () => {
    setRedes([redes[1], redes[3]]);

    expect(getLinks()).toHaveLength(2);

    expect(getLinks().map((link) => link.title)).toEqual(['Instagram', 'YouTube']);
  });

  it('should update links when the input changes', () => {
    setRedes(redes);

    setRedes([redes[0]]);

    expect(getLinks()).toHaveLength(1);

    expect(getLinks()[0].title).toBe('Facebook');
  });

  it('should remove navigation when the list becomes empty', () => {
    setRedes(redes);

    setRedes([]);

    expect(query('.redes-sociales')).toBeNull();
  });

  it('should apply the footer variant', () => {
    setRedes(redes);

    fixture.componentRef.setInput('variante', 'footer');

    fixture.detectChanges();

    expect(query('.redes-sociales--footer')).not.toBeNull();
  });

  it('should not apply footer styles in contacto variant', () => {
    setRedes(redes);

    expect(query('.redes-sociales--footer')).toBeNull();
  });

  it('should react to variant changes', () => {
    setRedes(redes);

    fixture.componentRef.setInput('variante', 'footer');

    fixture.detectChanges();

    fixture.componentRef.setInput('variante', 'contacto');

    fixture.detectChanges();

    expect(query('.redes-sociales--footer')).toBeNull();

    expect(getLinks()).toHaveLength(4);
  });
});
