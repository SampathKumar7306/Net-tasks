import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly features = [
    {
      icon: 'search',
      title: 'Search any title',
      description:
        'Type a show name and instantly query the live TVmaze catalogue – from timeless classics to brand-new releases.',
    },
    {
      icon: 'sliders',
      title: 'Smart filters',
      description:
        'Narrow results by language, genre, minimum rating or airing status to find exactly the series you are in the mood for.',
    },
    {
      icon: 'list',
      title: 'Episode guides',
      description:
        'Open any show to read its story, check the official website and browse every season episode by episode.',
    },
  ];
}
