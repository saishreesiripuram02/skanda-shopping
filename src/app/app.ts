import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminAuthService } from './core/auth/admin-auth';
import { CartService } from './core/services/cart';
import { ProfileService } from './core/services/profile';
import { ProductService } from './core/services/products';
import { WishlistService } from './core/services/wishlist';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly catalog = inject(ProductService);
  readonly categories = computed(() =>
    [...new Set(this.catalog.products().map((product) => product.category))]
      .sort((first, second) => first.localeCompare(second)),
  );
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
    return this.profileName.trim().charAt(0).toUpperCase();
  }

  get profileLinkLabel(): string {
    return `Open profile for ${this.profileName}`;
  }

  searchProducts(query: string): void {
    const term = query.trim();
    void this.router.navigate(['/shopping'], { queryParams: { q: term || null } });
  }
}
