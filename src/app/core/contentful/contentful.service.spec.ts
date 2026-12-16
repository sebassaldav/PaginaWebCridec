
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { CONTENTFUL_CONFIG } from './contentful.config';
import { ContentfulConfigurationError } from './contentful.errors';
import { ContentfulService } from './contentful.service';

describe('ContentfulService', () => {

  let service: ContentfulService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CONTENTFUL_CONFIG,
          useValue: {
            spaceId: '',
            accessToken: '',
            environmentId: 'master'
          }
        }
      ]
    });

    service = TestBed.inject(ContentfulService);
  });

  it('should create without credentials', () => {
    expect(service).toBeTruthy();
  });

  it('should defer entries configuration validation', () => {
    expect(() => service.getEntries({})).not.toThrow();
  });

  it('should defer entry configuration validation', () => {
    expect(() => service.getEntry('test-id')).not.toThrow();
  });

  it('should emit a configuration error when querying entries', async () => {
    await expect(
      firstValueFrom(service.getEntries({}))
    ).rejects.toBeInstanceOf(ContentfulConfigurationError);
  });

  it('should emit a configuration error when querying an entry', async () => {
    await expect(
      firstValueFrom(service.getEntry('test-id'))
    ).rejects.toBeInstanceOf(ContentfulConfigurationError);
  });

  it('should identify missing configuration fields', async () => {
    await expect(
      firstValueFrom(service.getEntries({}))
    ).rejects.toThrow('spaceId, accessToken');
  });

});
