import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * authGuard - blocks unauthenticated users.
 * No user in localStorage / AuthService -> redirect to /login.
 */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const auth = inject(AuthService);

  if (auth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

/**
 * roleGuard - checks the logged-in user's role against `route.data.role`.
 *   - not authenticated            -> /login
 *   - authenticated, wrong role    -> /unauthorized
 *   - authenticated, allowed role  -> true
 */
export const roleGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const user = auth.currentUser();

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  const allowedRoles = (route.data['role'] as string[] | undefined) ?? [];

  if (allowedRoles.length === 0 || allowedRoles.includes(user.role)) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};
