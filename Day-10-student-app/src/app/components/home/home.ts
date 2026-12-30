import { Component } from '@angular/core';

interface Feature {
  badge: string;
  title: string;
  description: string;
}

interface Highlight {
  value: string;
  label: string;
  description: string;
}

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly angularVersion = 'Angular 22';

  readonly heroPoints: string[] = [
    'Standalone components',
    'Clean HTML templates',
    'TypeScript by default',
  ];

  readonly features: Feature[] = [
    {
      badge: 'CMP',
      title: 'Components',
      description:
        'Self-contained building blocks that combine a template, styles and logic. This page is built from a Header, Home and Footer component.',
    },
    {
      badge: 'TPL',
      title: 'Templates',
      description:
        'Declarative HTML templates with built-in control flow such as @if and @for keep the view expressive and easy to read.',
    },
    {
      badge: 'BND',
      title: 'Data Binding',
      description:
        'Interpolation, property binding and event binding keep the template and component class perfectly in sync.',
    },
    {
      badge: 'RTG',
      title: 'Routing',
      description:
        'The Angular Router lets you move between views without a page reload, with support for static, dynamic and query-parameter routes.',
    },
  ];

  readonly checklist: string[] = [
    'Built on TypeScript for safer, better-tooled code',
    'Angular CLI for scaffolding, serving and production builds',
    'Powerful template syntax with signals and control flow',
    'Routing, forms, HTTP client and testing included out of the box',
  ];

  readonly highlights: Highlight[] = [
    {
      value: 'Standalone',
      label: 'Components first',
      description: 'Components declare their own imports, so there is no NgModule boilerplate.',
    },
    {
      value: 'Signals',
      label: 'Fine-grained reactivity',
      description: 'A simple, predictable way to track state and keep views up to date.',
    },
    {
      value: 'CLI',
      label: 'One toolkit',
      description: 'Generate code, run a dev server and ship optimized builds from one command line.',
    },
    {
      value: 'Bootstrap',
      label: 'Responsive by design',
      description: 'Paired here with Bootstrap 5 to make every section look great on any screen.',
    },
  ];
}
