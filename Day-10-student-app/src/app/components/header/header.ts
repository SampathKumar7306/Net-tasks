import { Component } from '@angular/core';

interface NavLink {
  label: string;
  fragment: string;
}

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  readonly appName = 'Student App';
  readonly navLinks: NavLink[] = [
    { label: 'Home', fragment: 'home' },
    { label: 'Features', fragment: 'features' },
    { label: 'Why Angular', fragment: 'why-angular' },
  ];
}
