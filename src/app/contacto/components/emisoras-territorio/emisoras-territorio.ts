import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';

import { EmisorasService } from '../../services/emisoras.service';

@Component({
  selector: 'app-emisoras-territorio',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './emisoras-territorio.html',
  styleUrl: './emisoras-territorio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmisorasTerritorio {
  private readonly emisorasService = inject(EmisorasService);

  readonly emisorasState$ = this.emisorasService.getEmisoras();
}
