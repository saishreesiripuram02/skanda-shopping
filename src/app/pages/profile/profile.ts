import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth';
import { ProfileService } from '../../core/services/profile';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile {
  private readonly formBuilder = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  readonly adminAuth = inject(AdminAuthService);
  readonly saved = signal(false);

  get shopperLoggedIn(): boolean {
    return this.profileService.isShopperLoggedIn();
  }

  get isLoggedIn(): boolean {
    return this.adminAuth.isAdmin() || this.shopperLoggedIn;
  }

  readonly profileForm = this.formBuilder.nonNullable.group({
    fullName: [this.profileService.profile().fullName, [Validators.required, Validators.minLength(2)]],
    email: [this.profileService.profile().email, [Validators.required, Validators.email]],
    phone: [this.profileService.profile().phone, [Validators.required]],
  });

  save(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.profileService.save(this.profileForm.getRawValue());
    this.saved.set(true);
  }

  logout(): void {
    this.adminAuth.logout();
    this.profileService.logoutShopper();
    void this.router.navigate(['/profile']);
  }

  get fullName(): string {
    return this.profileService.profile().fullName;
  }

  get initials(): string {
    return this.fullName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}
