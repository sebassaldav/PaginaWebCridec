import { AsyncPipe } from '@angular/common';

import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import {
  LogoInstitucional
} from '../shared/components/logo-institucional/logo-institucional';

import {
  RedesSociales
} from '../shared/components/redes-sociales/redes-sociales';

import {
  InformacionContactoService
} from '../shared/services/informacion-contacto.service';

@Component({
  selector: 'app-footer',
  imports: [
    AsyncPipe,
    LogoInstitucional,
    RedesSociales
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Footer {

  private readonly informacionContactoService =
    inject(InformacionContactoService);

  readonly contactoState$ =
    this.informacionContactoService.getInformacionContacto();

}