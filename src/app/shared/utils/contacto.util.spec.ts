import { describe, expect, it } from 'vitest';

import {
  crearRedSocial,
  crearUrlGoogleMaps,
  normalizarCorreos,
  normalizarTelefono,
  normalizarTextoOpcional,
  normalizarUbicacion,
} from './contacto.util';

import type { RedSocialTipo } from '../models/informacion-contacto.model';

describe('contacto.util', () => {
  describe('normalizarTextoOpcional', () => {
    it('should trim text', () => {
      expect(normalizarTextoOpcional('  CRIDEC  ')).toBe('CRIDEC');
    });

    it.each([null, undefined, '', '   '])('should return null for %s', (value) => {
      expect(normalizarTextoOpcional(value)).toBeNull();
    });
  });

  describe('normalizarTelefono', () => {
    it.each([
      ['3127227662', '3127227662'],
      ['312 722 7662', '3127227662'],
      ['+57 312 722 7662', '+573127227662'],
      ['(606) 123-4567', '6061234567'],
      [' 3127227662 ', '3127227662'],
    ])('should normalize %s', (value, expected) => {
      expect(normalizarTelefono(value)).toBe(expected);
    });

    it.each([
      null,
      undefined,
      '',
      'abc',
      '123',
      '1234567890123456',
      '3127227662 ext 123',
      'javascript:alert(1)',
      '++573127227662',
    ])('should reject invalid phone %s', (value) => {
      expect(normalizarTelefono(value)).toBeNull();
    });
  });

  describe('normalizarCorreos', () => {
    it('should normalize email addresses', () => {
      expect(normalizarCorreos([' contacto@example.com ', 'administracion@example.com'])).toEqual([
        'contacto@example.com',
        'administracion@example.com',
      ]);
    });

    it('should remove duplicated addresses', () => {
      expect(
        normalizarCorreos(['contacto@example.com', 'contacto@example.com', 'CONTACTO@example.com']),
      ).toEqual(['contacto@example.com']);
    });

    it('should remove invalid addresses', () => {
      expect(
        normalizarCorreos(['invalid', 'contacto@', '@example.com', '', 'contacto@example.com']),
      ).toEqual(['contacto@example.com']);
    });

    it('should return an empty array for null', () => {
      expect(normalizarCorreos(null)).toEqual([]);
    });

    it('should return an empty array for undefined', () => {
      expect(normalizarCorreos(undefined)).toEqual([]);
    });

    it('should handle an empty array', () => {
      expect(normalizarCorreos([])).toEqual([]);
    });

    it('should reject excessively long addresses', () => {
      expect(normalizarCorreos([`${'a'.repeat(255)}@example.com`])).toEqual([]);
    });

    it('should reject addresses with query parameters', () => {
      expect(normalizarCorreos(['contacto@example.com?subject=test'])).toEqual([]);
    });
  });

  describe('crearRedSocial', () => {
    const validCases: readonly [RedSocialTipo, string, string, string][] = [
      ['facebook', 'https://www.facebook.com/CRIDEC', 'Facebook', 'bi-facebook'],
      ['instagram', 'https://www.instagram.com/cridec_caldas', 'Instagram', 'bi-instagram'],
      ['x', 'https://x.com/CRIDEC_caldas', 'X', 'bi-twitter-x'],
      ['x', 'https://twitter.com/CRIDEC_caldas', 'X', 'bi-twitter-x'],
      ['youtube', 'https://www.youtube.com/@cridec', 'YouTube', 'bi-youtube'],
      ['youtube', 'https://youtu.be/-V_aWyCJDnI', 'YouTube', 'bi-youtube'],
    ];

    it.each(validCases)('should create a valid %s social network', (tipo, url, nombre, icono) => {
      expect(crearRedSocial(tipo, url)).toEqual({
        tipo,
        nombre,
        url,
        icono,
      });
    });

    it.each([
      null,
      undefined,
      '',
      '   ',
      'invalid-url',
      'http://facebook.com/CRIDEC',
      'https://example.com/CRIDEC',
      'https://facebook.com.example.com/CRIDEC',
      'https://fakefacebook.com/CRIDEC',
      'https://user:password@facebook.com/CRIDEC',
      'https://facebook.com:8080/CRIDEC',
      'javascript:alert(1)',
      'https://instagram.com/cridec',
    ])('should reject invalid Facebook URL %s', (value) => {
      expect(crearRedSocial('facebook', value)).toBeNull();
    });

    it('should trim a valid URL', () => {
      expect(crearRedSocial('facebook', ' https://facebook.com/CRIDEC ')?.url).toBe(
        'https://facebook.com/CRIDEC',
      );
    });
  });

  describe('normalizarUbicacion', () => {
    it('should accept valid coordinates', () => {
      expect(
        normalizarUbicacion({
          lat: 5.42,
          lon: -75.7,
        }),
      ).toEqual({
        lat: 5.42,
        lon: -75.7,
      });
    });

    it('should accept zero coordinates', () => {
      expect(
        normalizarUbicacion({
          lat: 0,
          lon: 0,
        }),
      ).toEqual({
        lat: 0,
        lon: 0,
      });
    });

    it.each([
      null,
      undefined,
      { lat: 91, lon: 0 },
      { lat: -91, lon: 0 },
      { lat: 0, lon: 181 },
      { lat: 0, lon: -181 },
      { lat: NaN, lon: 0 },
      { lat: 0, lon: Infinity },
    ])('should reject invalid coordinates', (value) => {
      expect(normalizarUbicacion(value)).toBeNull();
    });
  });

  describe('crearUrlGoogleMaps', () => {
    it('should create a Google Maps URL', () => {
      expect(
        crearUrlGoogleMaps({
          lat: 5.42,
          lon: -75.7,
        }),
      ).toBe('https://www.google.com/maps/search/?api=1&query=5.42%2C-75.7');
    });

    it('should return null for missing coordinates', () => {
      expect(crearUrlGoogleMaps(null)).toBeNull();
    });

    it('should return null for invalid coordinates', () => {
      expect(
        crearUrlGoogleMaps({
          lat: 100,
          lon: 0,
        }),
      ).toBeNull();
    });
  });
});
