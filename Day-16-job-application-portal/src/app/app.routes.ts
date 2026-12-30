import { Routes } from '@angular/router';
import { ApplicationDetails } from './components/application-details/application-details';
import { ApplicationsList } from './components/applications-list/applications-list';
import { Home } from './components/home/home';
import { JobApplicationForm } from './components/job-application-form/job-application-form';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home, title: 'Home | Job Portal' },
  { path: 'apply', component: JobApplicationForm, title: 'Apply Now | Job Portal' },
  { path: 'applications', component: ApplicationsList, title: 'Applications | Job Portal' },
  { path: 'applications/:id', component: ApplicationDetails, title: 'Application Details | Job Portal' },
  { path: '**', redirectTo: 'home' },
];
