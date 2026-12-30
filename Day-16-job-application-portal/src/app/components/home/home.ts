import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PortalFeature {
  icon: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  readonly features: PortalFeature[] = [
    {
      icon: '📝',
      title: 'One structured application',
      description:
        'Share your personal, educational and professional details in a single, guided form with instant validation.',
    },
    {
      icon: '🛠️',
      title: 'Showcase your skills',
      description: 'Add up to 10 technical skills with proficiency levels and highlight your best projects.',
    },
    {
      icon: '🔎',
      title: 'Review & track',
      description: 'Browse every submitted application, search by name, filter by role and open full details.',
    },
    {
      icon: '🔐',
      title: 'Password safe by design',
      description: 'Passwords are used only for validation and are never stored or displayed in the portal.',
    },
  ];

  readonly steps: string[] = [
    'Fill in your personal and contact information.',
    'Add your education, professional experience and expected salary.',
    'List your technical skills and projects.',
    'Create your portal account details and accept the terms.',
    'Submit and view your application under "Applications".',
  ];
}
