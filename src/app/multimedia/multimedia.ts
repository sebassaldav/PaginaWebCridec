import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Videoteca } from './components/videoteca/videoteca';

import { Fototeca } from './components/fototeca/fototeca';

@Component({
  selector: 'app-multimedia',
  standalone: true,
  imports: [Videoteca, Fototeca],
  templateUrl: './multimedia.html',
  styleUrl: './multimedia.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Multimedia {}
