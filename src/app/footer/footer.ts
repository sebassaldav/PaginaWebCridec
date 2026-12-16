import { Component } from '@angular/core';
import { LogoInstitucional } from '../shared/components/logo-institucional/logo-institucional';
@Component({
  selector: 'app-footer',
  imports: [LogoInstitucional],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {}
