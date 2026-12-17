import { LogoInstitucional } from '../shared/components/logo-institucional/logo-institucional';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { filter } from 'rxjs';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, LogoInstitucional],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar {
  private readonly router = inject(Router);

  private readonly menuOpen = signal(false);

  readonly isMenuOpen = this.menuOpen.asReadonly();

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),

        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.closeMenu();
      });
  }

  toggleMenu(): void {
    this.menuOpen.update((current) => !current);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  onEscape(event: Event, toggler: HTMLButtonElement): void {
    if (!this.isMenuOpen()) {
      return;
    }

    if (toggler.getClientRects().length === 0) {
      return;
    }

    event.preventDefault();

    this.closeMenu();

    toggler.focus();
  }
}
