import { Routes } from '@angular/router';
import { Appointments } from './pages/appointments/appointments';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    title: 'City Care Hospital | Home',
    component: Home,
  },
  {
    path: 'appointments',
    title: 'City Care Hospital | Appointments',
    component: Appointments,
  },
  { path: '**', redirectTo: 'home' },
];
