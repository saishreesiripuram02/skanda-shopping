import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const ADMIN_PIN = '2026';
const ADMIN_SESSION_KEY = 'skanda-admin-session';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  readonly isAdmin = signal(this.hasAdminSession());

  login(name: string, pin: string): boolean {
    const normalizedName = name.trim().toLowerCase().replace(/\s+/g, '');
    if (normalizedName !== 'saishree' || pin !== ADMIN_PIN) {
      return false;
    }

    this.isAdmin.set(true);
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
    } catch (error) {
      console.warn('Unable to save the Admin session in this browser.', error);
    }
    return true;
  }

  logout(): void {
    this.isAdmin.set(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (error) {
      console.warn('Unable to clear the Admin session from this browser.', error);
    }
  }

  private hasAdminSession(): boolean {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
    } catch (error) {
      console.warn('Unable to read the Admin session from this browser.', error);
      return false;
    }
  }
}

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AdminAuthService).isAdmin() || router.createUrlTree(['/admin-login']);
};
