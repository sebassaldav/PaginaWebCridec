
import {
  describe,
  expect,
  it
} from 'vitest';

import type {
  Asset,
  UnresolvedLink
} from 'contentful';

import {
  mapContentfulAsset,
  mapContentfulAssets
} from './contentful-asset.mapper';

function createAsset(
  url = '//images.ctfassets.net/test/imagen.jpg'
): Asset<undefined> {

  return {
    sys: {
      id: 'asset-001',
      type: 'Asset'
    },
    fields: {
      title: 'Imagen de prueba',
      description: 'Descripción de prueba',
      file: {
        url,
        fileName: 'imagen.jpg',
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
  } as Asset<undefined>;
}

describe('ContentfulAssetMapper', () => {

  it('should map a valid asset', () => {

    expect(mapContentfulAsset(createAsset())).toEqual({
      id: 'asset-001',
      url: 'https://images.ctfassets.net/test/imagen.jpg',
      titulo: 'Imagen de prueba',
      descripcion: 'Descripción de prueba',
      contentType: 'image/jpeg',
      ancho: 1920,
      alto: 1080
    });
  });

  it('should normalize an HTTP URL to HTTPS', () => {

    const asset = createAsset(
      'http://images.ctfassets.net/test/imagen.jpg'
    );

    expect(mapContentfulAsset(asset)?.url).toBe(
      'https://images.ctfassets.net/test/imagen.jpg'
    );
  });

  it('should preserve an HTTPS URL', () => {

    const url =
      'https://images.ctfassets.net/test/imagen.jpg';

    expect(
      mapContentfulAsset(createAsset(url))?.url
    ).toBe(url);
  });

  it('should return null for an invalid URL', () => {

    expect(
      mapContentfulAsset(createAsset('invalid-url'))
    ).toBeNull();
  });

  it('should return null for an empty URL', () => {

    expect(
      mapContentfulAsset(createAsset(''))
    ).toBeNull();
  });

  it('should reject unsupported URL protocols', () => {

    expect(
      mapContentfulAsset(
        createAsset('javascript:alert(1)')
      )
    ).toBeNull();
  });

  it('should reject URLs containing credentials', () => {

    expect(
      mapContentfulAsset(
        createAsset('https://user:password@example.com/image.jpg')
      )
    ).toBeNull();
  });

  it('should return null for an unresolved asset link', () => {

    const link: UnresolvedLink<'Asset'> = {
      sys: {
        type: 'Link',
        linkType: 'Asset',
        id: 'unresolved-001'
      }
    };

    expect(mapContentfulAsset(link)).toBeNull();
  });

  it('should return null for an undefined asset', () => {

    expect(
      mapContentfulAsset(undefined)
    ).toBeNull();
  });

  it('should return null for a null asset', () => {

    expect(
      mapContentfulAsset(null)
    ).toBeNull();
  });

  it('should return null when the file is missing', () => {

    const asset = createAsset();

    delete asset.fields.file;

    expect(
      mapContentfulAsset(asset)
    ).toBeNull();
  });

  it('should map files without image dimensions', () => {

    const asset = createAsset();

    if (asset.fields.file) {
      asset.fields.file.contentType = 'application/pdf';
      asset.fields.file.details = {
        size: 204800
      };
    }

    const result = mapContentfulAsset(asset);

    expect(result?.contentType).toBe('application/pdf');
    expect(result?.ancho).toBeUndefined();
    expect(result?.alto).toBeUndefined();
  });

  it('should map multiple assets', () => {

    const assets = [
      createAsset(),
      createAsset()
    ];

    expect(
      mapContentfulAssets(assets)
    ).toHaveLength(2);
  });

  it('should filter invalid asset references', () => {

    const assets = [
      createAsset(),
      undefined,
      null,
      createAsset('invalid-url')
    ];

    expect(
      mapContentfulAssets(assets)
    ).toHaveLength(1);
  });

  it('should return an empty array for missing assets', () => {

    expect(mapContentfulAssets(undefined)).toEqual([]);
    expect(mapContentfulAssets(null)).toEqual([]);
  });

  it('should return an empty array for an empty collection', () => {

    expect(mapContentfulAssets([])).toEqual([]);
  });
});
