import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';
import { AdminEmployees } from './components/admin-employees/admin-employees';
import { EmployeeDashboard } from './components/employee-dashboard/employee-dashboard';
import { Unauthorized } from './components/unauthorized/unauthorized';
import { authGuard, roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public route
  { path: 'login', component: Login, title: 'Login | Employee Management' },

  // Admin-only routes (authGuard blocks guests, roleGuard blocks other roles)
  {
    path: 'admin/dashboard',
    component: AdminDashboard,
    canActivate: [authGuard, roleGuard],
    data: { role: ['ADMIN'] },
    title: 'Admin Dashboard | Employee Management',
  },
  {
    path: 'admin/employees',
    component: AdminEmployees,
    canActivate: [authGuard, roleGuard],
    data: { role: ['ADMIN'] },
    title: 'Manage Employees | Employee Management',
  },

  // Employee-only route
  {
    path: 'employee/dashboard',
    component: EmployeeDashboard,
    canActivate: [authGuard, roleGuard],
    data: { role: ['EMPLOYEE'] },
    title: 'Employee Dashboard | Employee Management',
  },

  // Public route shown when an authenticated user lacks the required role
  { path: 'unauthorized', component: Unauthorized, title: 'Unauthorized | Employee Management' },

  // Unknown URLs fall back to the login page
  { path: '**', redirectTo: 'login' },
];
