
import {
  describe,
  expect,
  it
} from 'vitest';

import type {
  MediaAsset
} from '../models/media-asset.model';

import {
  getContentfulImageUrl
} from './contentful-image.util';

const IMAGE: MediaAsset = {
  id: 'asset-001',
  url: 'https://images.ctfassets.net/test/imagen.jpg',
  titulo: 'Imagen de prueba',
  descripcion: '',
  contentType: 'image/jpeg',
  ancho: 1920,
  alto: 1080
};

describe('ContentfulImageUtil', () => {

  it('should add image optimization parameters', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        width: 640,
        height: 480,
        quality: 80,
        format: 'webp'
      })
    );

    expect(result.searchParams.get('w')).toBe('640');
    expect(result.searchParams.get('h')).toBe('480');
    expect(result.searchParams.get('q')).toBe('80');
    expect(result.searchParams.get('fm')).toBe('webp');
  });

  it('should preserve existing query parameters', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      url: `${IMAGE.url}?existing=value`
    };

    const result = new URL(
      getContentfulImageUrl(asset, {
        width: 640
      })
    );

    expect(result.searchParams.get('existing')).toBe('value');
    expect(result.searchParams.get('w')).toBe('640');
  });

  it('should replace existing optimization parameters', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      url: `${IMAGE.url}?w=1200`
    };

    const result = new URL(
      getContentfulImageUrl(asset, {
        width: 640
      })
    );

    expect(result.searchParams.getAll('w')).toEqual(['640']);
  });

  it('should limit image dimensions to 4000 pixels', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        width: 8000,
        height: 6000
      })
    );

    expect(result.searchParams.get('w')).toBe('4000');
    expect(result.searchParams.get('h')).toBe('4000');
  });

  it('should limit image quality to 100', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        quality: 150
      })
    );

    expect(result.searchParams.get('q')).toBe('100');
  });

  it('should limit image quality to a minimum of 1', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        quality: -10
      })
    );

    expect(result.searchParams.get('q')).toBe('1');
  });

  it('should ignore invalid dimensions', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        width: -100,
        height: 0
      })
    );

    expect(result.searchParams.has('w')).toBe(false);
    expect(result.searchParams.has('h')).toBe(false);
  });

  it('should ignore non-finite values', () => {

    const result = new URL(
      getContentfulImageUrl(IMAGE, {
        width: Number.NaN,
        height: Number.POSITIVE_INFINITY,
        quality: Number.NaN
      })
    );

    expect(result.search).toBe('');
  });

  it('should preserve non-image assets', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      contentType: 'application/pdf'
    };

    expect(
      getContentfulImageUrl(asset, {
        width: 640
      })
    ).toBe(asset.url);
  });

  it('should preserve SVG images', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      contentType: 'image/svg+xml'
    };

    expect(
      getContentfulImageUrl(asset, {
        format: 'webp'
      })
    ).toBe(asset.url);
  });

  it('should preserve images from external hosts', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      url: 'https://example.com/imagen.jpg'
    };

    expect(
      getContentfulImageUrl(asset, {
        width: 640
      })
    ).toBe(asset.url);
  });

  it('should preserve an invalid URL', () => {

    const asset: MediaAsset = {
      ...IMAGE,
      url: 'invalid-url'
    };

    expect(
      getContentfulImageUrl(asset, {
        width: 640
      })
    ).toBe(asset.url);
  });

  it('should preserve the original URL without options', () => {

    expect(
      getContentfulImageUrl(IMAGE)
    ).toBe(IMAGE.url);
  });

  it('should not mutate the original asset', () => {

    const original = { ...IMAGE };

    getContentfulImageUrl(IMAGE, {
      width: 640,
      quality: 80,
      format: 'webp'
    });

    expect(IMAGE).toEqual(original);
  });
});
