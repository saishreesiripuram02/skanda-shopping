import { Injectable, signal } from '@angular/core';

export interface ProfileDetails {
  fullName: string;
  email: string;
  phone: string;
}

const SHOPPER_STORAGE_KEY = 'skanda-profile';
const ADMIN_STORAGE_KEY = 'skanda-admin-profile';
const SHOPPER_SESSION_KEY = 'skanda-shopper-session';
const SHOPPER_PROFILE: ProfileDetails = {
  fullName: 'Skanda Mende',
  email: 'skanda@example.com',
  phone: '+1 555 0142',
};
const ADMIN_PROFILE: ProfileDetails = {
  fullName: 'Saishree',
  email: '',
  phone: '',
};

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private activeAccount: 'shopper' | 'admin' = 'shopper';
  readonly isShopperLoggedIn = signal(this.hasShopperSession());
  readonly profile = signal<ProfileDetails>(this.loadProfile(SHOPPER_STORAGE_KEY, SHOPPER_PROFILE));

  useAdminProfile(): void {
    this.activeAccount = 'admin';
    this.profile.set(this.loadProfile(ADMIN_STORAGE_KEY, ADMIN_PROFILE));
  }

  useShopperProfile(): void {
    this.activeAccount = 'shopper';
    this.profile.set(this.loadProfile(SHOPPER_STORAGE_KEY, SHOPPER_PROFILE));
  }

  loginShopper(profile: Pick<ProfileDetails, 'fullName' | 'email'>): void {
    this.activeAccount = 'shopper';
    const savedProfile = this.loadProfile(SHOPPER_STORAGE_KEY, SHOPPER_PROFILE);
    const email = profile.email.trim().toLowerCase();
    this.profile.set({
      fullName: profile.fullName.trim(),
      email,
      phone: savedProfile.email.toLowerCase() === email ? savedProfile.phone : '',
    });
    this.save(this.profile());
    this.isShopperLoggedIn.set(true);
    try {
      sessionStorage.setItem(SHOPPER_SESSION_KEY, 'active');
    } catch (error) {
      console.warn('Unable to save the shopper session in this browser.', error);
    }
  }

  logoutShopper(): void {
    this.activeAccount = 'shopper';
    this.profile.set(this.loadProfile(SHOPPER_STORAGE_KEY, SHOPPER_PROFILE));
    this.isShopperLoggedIn.set(false);
    try {
      sessionStorage.removeItem(SHOPPER_SESSION_KEY);
    } catch (error) {
      console.warn('Unable to clear the shopper session in this browser.', error);
    }
  }

  save(profile: ProfileDetails): void {
    const savedProfile = { ...profile };
    this.profile.set(savedProfile);

    try {
      const storageKey = this.activeAccount === 'admin' ? ADMIN_STORAGE_KEY : SHOPPER_STORAGE_KEY;
      localStorage.setItem(storageKey, JSON.stringify(savedProfile));
    } catch (error) {
      console.error('Unable to save profile details.', error);
    }
  }

  private loadProfile(storageKey: string, defaultProfile: ProfileDetails): ProfileDetails {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<ProfileDetails>;
        return {
          fullName: parsed.fullName || defaultProfile.fullName,
          email: parsed.email || defaultProfile.email,
          phone: parsed.phone || defaultProfile.phone,
        };
      }
    } catch (error) {
      console.warn('Unable to load saved profile details.', error);
    }

    return { ...defaultProfile };
  }

  private hasShopperSession(): boolean {
    try {
      return sessionStorage.getItem(SHOPPER_SESSION_KEY) === 'active';
    } catch (error) {
      console.warn('Unable to read the shopper sign-in state from this browser.', error);
      return false;
    }
  }
}
