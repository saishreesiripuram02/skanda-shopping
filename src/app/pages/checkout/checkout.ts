import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth';
import { CartService } from '../../core/services/cart';
import { OrdersService } from '../../core/services/orders';
import { ProfileService } from '../../core/services/profile';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Checkout {
  private readonly formBuilder = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly adminAuth = inject(AdminAuthService);
  private readonly router = inject(Router);
  private readonly orders = inject(OrdersService);
  readonly cart = inject(CartService);
  readonly orderPlaced = signal(false);
  readonly confettiPieces = Array.from({ length: 12 }, (_, index) => index + 1);

  get isLoggedIn(): boolean {
    return this.profileService.isShopperLoggedIn() || this.adminAuth.isAdmin();
  }

  readonly checkoutForm = this.formBuilder.nonNullable.group({
    fullName: [this.profileService.profile().fullName, [Validators.required, Validators.minLength(2)]],
    email: [this.profileService.profile().email, [Validators.required, Validators.email]],
    phone: [this.profileService.profile().phone, [Validators.required]],
    address: ['', [Validators.required]],
    city: ['', [Validators.required]],
    postalCode: ['', [Validators.required]],
    country: ['United States', [Validators.required]],
    paymentMethod: ['Card', [Validators.required]],
  });

  readonly cardForm = this.formBuilder.nonNullable.group({
    cardholderName: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{13,19}$/)]],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    securityCode: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  formatExpiry(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }

    const input = event.target;
    const digitsBeforeCursor = input.value
      .slice(0, input.selectionStart ?? input.value.length)
      .replace(/\D/g, '').length;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    const cursor = digitsBeforeCursor + (digitsBeforeCursor > 2 ? 1 : 0);

    input.value = formatted;
    input.setSelectionRange(cursor, cursor);
    this.cardForm.controls.expiry.setValue(formatted);
  }

  submit(): void {
    if (!this.isLoggedIn) {
      return;
    }

    if (this.cart.count() === 0) {
      return;
    }

    const cardPayment = this.checkoutForm.controls.paymentMethod.value === 'Card';
    if (this.checkoutForm.invalid || (cardPayment && this.cardForm.invalid)) {
      this.checkoutForm.markAllAsTouched();
      if (cardPayment) {
        this.cardForm.markAllAsTouched();
      }
      return;
    }

    this.orders.place(this.cart.items(), this.cart.total());
    this.orderPlaced.set(true);
    this.cart.items.set([]);
    this.cardForm.reset();

    window.setTimeout(() => {
      void this.router.navigate(['/home']);
    }, 2800);
  }

  continueShopping(): void {
    void this.router.navigate(['/home']);
  }

  trackOrder(): void {
    void this.router.navigate(['/tracking']);
  }
}
