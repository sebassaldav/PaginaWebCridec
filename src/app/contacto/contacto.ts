import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import {
  AsyncPipe
} from '@angular/common';

import {
  InformacionContactoService
} from '../shared/services/informacion-contacto.service';

import {
  RedesSociales
} from '../shared/components/redes-sociales/redes-sociales';

import {
  crearUrlGoogleMaps
} from '../shared/utils/contacto.util';

import {
  FormularioContacto
} from './components/formulario-contacto/formulario-contacto';

import {
  EmisorasTerritorio
} from './components/emisoras-territorio/emisoras-territorio';

import { MarkdownPipe } from '../shared/pipes/markdown.pipe';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [
    AsyncPipe,
    RedesSociales,
    FormularioContacto,
    EmisorasTerritorio,
    MarkdownPipe
  ],
  templateUrl: './contacto.html',
  styleUrl: './contacto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Contacto {

  private readonly informacionContactoService =
    inject(InformacionContactoService);

  readonly contactoState$ =
    this.informacionContactoService
      .getInformacionContacto();

  readonly crearUrlGoogleMaps = crearUrlGoogleMaps;

  crearEnlaceCorreo(correo: string): string {

    return `mailto:${
      encodeURIComponent(correo).replace(/%40/g, '@')
    }`;

  }

}