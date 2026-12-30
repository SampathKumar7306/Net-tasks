import { Component, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { DEPARTMENTS } from '../../data/students';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly appName = 'EduCampus';
  readonly tagline = 'Student Management';
  readonly departments = DEPARTMENTS;

  /** Controls the collapsed mobile menu (Bootstrap CSS only - no Bootstrap JS needed). */
  readonly menuOpen = signal(false);

  /** Active when the path matches exactly; query parameters and fragments are ignored. */
  readonly exactMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  /** Active only when both the path and the query parameters match exactly. */
  readonly exactQueryMatch: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'exact',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
