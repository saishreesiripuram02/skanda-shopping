import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth';
import { ProfileService } from '../../core/services/profile';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLogin {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminAuth = inject(AdminAuthService);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  readonly invalidCredentials = signal(false);

  readonly loginForm = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    pin: ['', Validators.required],
  });

  submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (!this.adminAuth.login(this.loginForm.controls.name.value, this.loginForm.controls.pin.value)) {
      this.invalidCredentials.set(true);
      this.loginForm.controls.pin.reset();
      return;
    }

    this.profileService.useAdminProfile();
    void this.router.navigate(['/profile']);
  }
}
