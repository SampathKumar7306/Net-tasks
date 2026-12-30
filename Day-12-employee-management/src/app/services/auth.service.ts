import { Injectable, signal } from '@angular/core';
import { AuthUser, Role } from '../models/employee.model';
import { CREDENTIALS, STATIC_USERS } from '../data/employees';

const AUTH_STORAGE_KEY = 'authUser';
const ROLE_STORAGE_KEY = 'role';

/**
 * Handles static credential based login / logout.
 * The logged-in user (with role) is persisted in localStorage so that
 * route guards keep working after a page refresh.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<AuthUser | null>(this.readStoredUser());

  /** Read-only signal consumed by the header, login page and dashboards. */
  readonly currentUser = this._currentUser.asReadonly();

  /**
   * Validates the given credentials against the static accounts.
   * On success the user + role are written to localStorage and returned.
   */
  login(email: string, password: string): AuthUser | null {
    const normalizedEmail = email.trim().toLowerCase();
    const user = STATIC_USERS.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user || CREDENTIALS[user.email] !== password) {
      return null;
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    localStorage.setItem(ROLE_STORAGE_KEY, user.role);
    this._currentUser.set(user);
    return user;
  }

  /** Clears authentication information from localStorage and memory. */
  logout(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(ROLE_STORAGE_KEY);
    this._currentUser.set(null);
  }

  isLoggedIn(): boolean {
    return this._currentUser() !== null;
  }

  /** Landing route for the currently logged-in role. */
  getHomeRoute(): string {
    const user = this._currentUser();
    if (user?.role === 'ADMIN') {
      return '/admin/dashboard';
    }
    if (user?.role === 'EMPLOYEE') {
      return '/employee/dashboard';
    }
    return '/login';
  }

  /** Role of the logged-in user (kept in sync with the `role` localStorage key). */
  getRole(): Role | null {
    return this._currentUser()?.role ?? null;
  }

  /** Safely reads and validates the user stored in localStorage. */
  private readStoredUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as Partial<AuthUser> | null;
      const isValid =
        parsed !== null &&
        typeof parsed.email === 'string' &&
        (parsed.role === 'ADMIN' || parsed.role === 'EMPLOYEE');

      if (!isValid) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(ROLE_STORAGE_KEY);
        return null;
      }

      return {
        name: typeof parsed!.name === 'string' && parsed!.name ? parsed!.name : parsed!.email!,
        email: parsed!.email!,
        role: parsed!.role as Role,
      };
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(ROLE_STORAGE_KEY);
      return null;
    }
  }
}
