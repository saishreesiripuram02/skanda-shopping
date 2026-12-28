import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProfileService } from '../../core/services/profile';

@Component({
  selector: 'app-shopper-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './shopper-login.html',
  styleUrl: './shopper-login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopperLogin {
  private readonly formBuilder = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly passwordMismatch = signal(false);
  readonly passwordVisible = signal(false);
  readonly confirmPasswordVisible = signal(false);

  readonly loginForm = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.pattern(/\S/)]],
    lastName: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    confirmPassword: ['', Validators.required],
  });

  submit(): void {
    this.passwordMismatch.set(false);
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { firstName, lastName, email, password, confirmPassword } = this.loginForm.getRawValue();
    if (password !== confirmPassword) {
      this.passwordMismatch.set(true);
      return;
    }

    this.profileService.loginShopper({
      fullName: `${firstName.trim()} ${lastName.trim()}`,
      email: email.trim().toLowerCase(),
    });
    this.loginForm.controls.password.reset();
    this.loginForm.controls.confirmPassword.reset();

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(
      returnUrl === '/checkout' || returnUrl === '/tracking' ? returnUrl : '/profile',
    );
  }

  togglePasswordVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility(): void {
    this.confirmPasswordVisible.update((visible) => !visible);
  }
}
