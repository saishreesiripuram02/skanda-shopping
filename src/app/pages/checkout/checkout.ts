import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../cart';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Checkout {
  private readonly formBuilder = inject(FormBuilder);
  readonly cart = inject(CartService);
  readonly submitted = signal(false);

  readonly checkoutForm = this.formBuilder.nonNullable.group({
    fullName: ['Skanda Mende', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    address: ['', [Validators.required]],
    city: ['', [Validators.required]],
    postalCode: ['', [Validators.required]],
    country: ['United States', [Validators.required]],
    paymentMethod: ['Card', [Validators.required]],
  });

  submit(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.submitted.set(true);
    const details = this.checkoutForm.getRawValue();
    const orderItems = this.cart.items()
      .map((item) => `${item.name} x ${item.quantity} - $${item.price * item.quantity}`)
      .join('\n');
    const body = [
      'Common Form order confirmation',
      '',
      `Name: ${details.fullName}`,
      `Email: ${details.email}`,
      `Phone: ${details.phone}`,
      `Address: ${details.address}`,
      `City: ${details.city}`,
      `Postal code: ${details.postalCode}`,
      `Country: ${details.country}`,
      `Payment method: ${details.paymentMethod}`,
      '',
      'Order:',
      orderItems,
      '',
      `Total: $${this.cart.total()}`,
    ].join('\n');

    window.location.href = `mailto:${encodeURIComponent(details.email)}?subject=${encodeURIComponent('Your Common Form order')}&body=${encodeURIComponent(body)}`;
  }
}
