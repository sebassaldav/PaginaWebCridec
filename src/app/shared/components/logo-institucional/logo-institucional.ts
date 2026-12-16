import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal
} from '@angular/core';

import {
  LogoInstitucionalService
} from '../../services/logo-institucional.service';

import {
  MediaAsset
} from '../../models/media-asset.model';

@Component({
  selector: 'app-logo-institucional',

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

    if (!logo) {
      return null;
    }

    if (!logo.contentType.startsWith('image/')) {
      return null;
    }

    if (this.failedImageUrl() === logo.url) {
      return null;
    }

    return logo.url;
  }

  onImageError(url: string): void {

    this.failedImageUrl.set(url);
  }
}