import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS } from '../../data/students';

interface FooterLink {
  label: string;
  link: string;
}

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly currentYear = new Date().getFullYear();
  readonly appName = 'EduCampus';
  readonly departments = DEPARTMENTS;

  readonly quickLinks: FooterLink[] = [
    { label: 'Home', link: '/home' },
    { label: 'About Institution', link: '/about' },
    { label: 'Student Directory', link: '/students' },
  ];
}
