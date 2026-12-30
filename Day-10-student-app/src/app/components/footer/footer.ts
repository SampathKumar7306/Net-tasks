import { Component } from '@angular/core';

interface FooterLink {
  label: string;
  fragment: string;
}

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly currentYear = new Date().getFullYear();
  readonly appName = 'Student App';

  readonly quickLinks: FooterLink[] = [
    { label: 'Home', fragment: 'home' },
    { label: 'Features', fragment: 'features' },
    { label: 'Why Angular', fragment: 'why-angular' },
  ];

  readonly techStack: string[] = ['Angular 22', 'TypeScript', 'Bootstrap 5', 'HTML & CSS'];
}
