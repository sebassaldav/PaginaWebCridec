
import { describe, expect, it } from 'vitest';

import {
  getNewsCategoryClass
} from './news-category.util';

describe('getNewsCategoryClass', () => {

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
    ['Convocatorias', 'category-announcements']
  ])(
    'should map %s to %s',
    (category, expected) => {

      expect(
        getNewsCategoryClass(category)
      ).toBe(expected);
    }
  );

  it.each([
    ['SALUD', 'category-health'],
    ['  Territorio  ', 'category-territory'],
    ['Gobierno   Propio', 'category-government'],
    ['EDUCACIÓN', 'category-education'],
    ['Educacion', 'category-education'],
    ['Economia Propia', 'category-economy'],
    ['Deporte y Recreacion', 'category-sports'],
    ['  MUJER   Y   FAMILIA  ', 'category-women-family']
  ])(
    'should normalize %s',
    (category, expected) => {

      expect(
        getNewsCategoryClass(category)
      ).toBe(expected);
    }
  );

  it.each([
    '',
    '   ',
    'Nueva categoría',
    'constructor',
    '__proto__',
    null,
    undefined
  ])(
    'should use the default class for %s',
    (category) => {

      expect(
        getNewsCategoryClass(category)
      ).toBe('category-default');
    }
  );

});
