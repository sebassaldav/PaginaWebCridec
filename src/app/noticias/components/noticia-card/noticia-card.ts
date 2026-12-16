
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal
} from '@angular/core';

import type {
  NoticiaResumen
} from '../../models/noticia.model';

import {
  getContentfulImageUrl
} from '../../../shared/utils/contentful-image.util';

const NEWS_DATE_FORMATTER = new Intl.DateTimeFormat(
  'es-CO',
  {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Bogota'
  }
);

@Component({
  selector: 'app-noticia-card',
  imports: [],
  templateUrl: './noticia-card.html',
  styleUrl: './noticia-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NoticiaCard {

  readonly noticia = input.required<NoticiaResumen>();

  readonly leerNoticia = output<string>();

  private readonly failedImageUrl =
    signal<string | null>(null);

  readonly imagenUrl = computed(() => {

    const imagen = this.noticia().imagenPrincipal;

    if (
      !imagen ||
      !imagen.contentType.startsWith('image/')
    ) {
      return null;
    }

    return getContentfulImageUrl(imagen, {
      width: 640,
      quality: 80,
      format: 'webp'
    });
  });

  readonly mostrarImagen = computed(() => {

    const url = this.imagenUrl();

    return url !== null &&
      url !== this.failedImageUrl();
  });

  readonly imagenAlt = computed(() => {

    const noticia = this.noticia();

    return noticia.imagenPrincipal?.descripcion.trim()
      || noticia.imagenPrincipal?.titulo.trim()
      || noticia.titular;
  });

  readonly fechaFormateada = computed(() => {

    const fecha = new Date(
      this.noticia().fechaPublicacion
    );

    if (Number.isNaN(fecha.getTime())) {
      return 'Fecha no disponible';
    }

    return NEWS_DATE_FORMATTER.format(fecha);
  });

  readonly categoriaNormalizada = computed(() =>
    this.noticia().categoria
      .trim()
      .toLocaleLowerCase('es-CO')
  );

  onImageError(url: string): void {

    this.failedImageUrl.set(url);
  }

  onLeerNoticia(): void {

    this.leerNoticia.emit(
      this.noticia().id
    );
  }
}
