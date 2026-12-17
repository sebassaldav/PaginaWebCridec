
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';

import { AsyncPipe } from '@angular/common';

import {
  LogoInstitucionalService
} from '../../services/logo-institucional.service';

import {
  MediaAsset
} from '../../models/media-asset.model';

import {
  getContentfulImageUrl
} from '../../utils/contentful-image.util';

@Component({
  selector: 'app-logo-institucional',
  standalone: true,
  imports: [
    AsyncPipe
  ],
  templateUrl: './logo-institucional.html',
  styleUrl: './logo-institucional.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LogoInstitucional {

  private readonly logoService =
    inject(LogoInstitucionalService);

  private readonly failedImageUrl =
    signal<string | null>(null);

  readonly logoState$ =
    this.logoService.getLogo();

  getLogoUrl(logo: MediaAsset | null): string | null {

    if (!logo || !logo.contentType.startsWith('image/')) {
      return null;
    }

    const optimizedUrl = getContentfulImageUrl(logo, {
      width: Math.min(logo.ancho ?? 360, 360),
      height: Math.min(logo.alto ?? 240, 240),
      quality: 95,
      format: 'webp'
    });

    if (this.failedImageUrl() === optimizedUrl) {
      return null;
    }

    return optimizedUrl;
  }

  onImageError(url: string): void {
    this.failedImageUrl.set(url);
  }
}
