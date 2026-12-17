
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

import { BehaviorSubject } from 'rxjs';

import {
  LogoInstitucional
} from './logo-institucional';

import {
  LogoInstitucionalService
} from '../../services/logo-institucional.service';

import {
  MediaAsset
} from '../../models/media-asset.model';

import {
  RequestState
} from '../../models/request-state.model';

describe('LogoInstitucional', () => {

  let fixture: ComponentFixture<LogoInstitucional>;

  let component: LogoInstitucional;

  let state$: BehaviorSubject<
    RequestState<MediaAsset | null>
  >;

  const getLogoMock = vi.fn();

  const logo: MediaAsset = {
    id: 'logo-1',

    url:
      'https://images.ctfassets.net/space/logo.png',

    titulo: 'Logo CRIDEC',

    descripcion: 'Logo institucional',

    contentType: 'image/png',

    ancho: 800,

    alto: 400
  };

  function getImage(): HTMLImageElement | null {

    return (
      fixture.nativeElement as HTMLElement
    ).querySelector<HTMLImageElement>(
      '.institutional-logo'
    );
  }

  beforeEach(async () => {

    getLogoMock.mockReset();

    state$ = new BehaviorSubject<
      RequestState<MediaAsset | null>
    >({
      status: 'success',

      data: logo
    });

    getLogoMock.mockReturnValue(
      state$.asObservable()
    );

    TestBed.configureTestingModule({
      imports: [
        LogoInstitucional
      ]
    });

    TestBed.overrideProvider(
      LogoInstitucionalService,
      {
        useValue: {
          getLogo: getLogoMock
        }
      }
    );

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(
      LogoInstitucional
    );

    component = fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create the component', () => {

    expect(component).toBeTruthy();
  });

  it('should request the logo once', () => {

    expect(getLogoMock)
      .toHaveBeenCalledTimes(1);
  });

  it('should render the optimized logo URL', () => {

    expect(getImage()?.getAttribute('src'))
      .toBe(`${logo.url}?w=360&h=240&q=95&fm=webp`);
  });

  it('should provide accessible alternative text', () => {

    expect(getImage()?.getAttribute('alt'))
      .toBe('Logo CRIDEC');
  });

  it('should preserve the original image dimensions', () => {

    expect(getImage()?.getAttribute('width'))
      .toBe('800');

    expect(getImage()?.getAttribute('height'))
      .toBe('400');
  });

  it('should not render an image while loading', () => {

    state$.next({
      status: 'loading'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should not render an image in the empty state', () => {

    state$.next({
      status: 'empty'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should not render an image in the error state', () => {

    state$.next({
      status: 'error',

      message: 'Error de Contentful.'
    });

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should hide a broken image', () => {

    const image = getImage();

    expect(image).not.toBeNull();

    image!.dispatchEvent(
      new Event('error')
    );

    fixture.detectChanges();

    expect(getImage()).toBeNull();
  });

  it('should handle a null logo', () => {

    expect(component.getLogoUrl(null))
      .toBeNull();
  });

  it('should reject non-image resources', () => {

    expect(
      component.getLogoUrl({
        ...logo,

        contentType: 'application/pdf'
      })
    ).toBeNull();
  });

  it('should allow a different image after an image error', () => {

    const image = getImage();

    expect(image).not.toBeNull();

    image!.dispatchEvent(new Event('error'));

    fixture.detectChanges();

    expect(getImage()).toBeNull();

    const newLogo: MediaAsset = {
      ...logo,

      url:
        'https://images.ctfassets.net/space/new-logo.png'
    };

    state$.next({
      status: 'success',

      data: newLogo
    });

    fixture.detectChanges();

    expect(getImage()?.getAttribute('src'))
      .toBe(`${newLogo.url}?w=360&h=240&q=95&fm=webp`);
  });

  it('should not request the logo again during change detection', () => {

    fixture.detectChanges();

    fixture.detectChanges();

    expect(getLogoMock)
      .toHaveBeenCalledTimes(1);
  });

});
