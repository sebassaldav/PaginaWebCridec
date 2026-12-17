import {
  ChangeDetectionStrategy,
  Component,
  input
} from '@angular/core';

import {
  RedSocial
} from '../../models/informacion-contacto.model';

@Component({
  selector: 'app-redes-sociales',
  imports: [],
  templateUrl: './redes-sociales.html',
  styleUrl: './redes-sociales.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RedesSociales {

  readonly redes = input<readonly RedSocial[]>([]);

  readonly variante = input<'contacto' | 'footer'>(
    'contacto'
  );

}