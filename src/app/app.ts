import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminAuthService } from './admin-auth';
import { CartService } from './cart';
import { ProfileService } from './profile';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly cart = inject(CartService);
  readonly adminAuth = inject(AdminAuthService);
  private readonly profileService = inject(ProfileService);

  constructor() {
    if (this.adminAuth.isAdmin()) {
      this.profileService.useAdminProfile();
    }
  }

  get profileName(): string {
    return this.profileService.profile().fullName;
  }

  get isProfileLoggedIn(): boolean {
    return this.adminAuth.isAdmin() || this.profileService.isShopperLoggedIn();
  }

  get profileInitial(): string {
    return this.profileName.split(' ').at(-1)?.charAt(0).toUpperCase() ?? '';
  }

  get profileLinkLabel(): string {
    return `Open profile for ${this.profileName}`;
  }

  get profileTooltip(): string {
    return this.profileName;
  }

}
