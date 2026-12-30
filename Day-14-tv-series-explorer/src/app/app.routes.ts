import { Routes } from '@angular/router';
import { Episodes } from './components/episodes/episodes';
import { Home } from './components/home/home';
import { ShowDetails } from './components/show-details/show-details';
import { Shows } from './components/shows/shows';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', title: 'Home | TV Series Explorer', component: Home },
  { path: 'shows', title: 'TV Shows | TV Series Explorer', component: Shows },
  { path: 'shows/:id/episodes', title: 'Episodes | TV Series Explorer', component: Episodes },
  { path: 'shows/:id', title: 'Show Details | TV Series Explorer', component: ShowDetails },
  { path: '**', redirectTo: 'home' },
];
