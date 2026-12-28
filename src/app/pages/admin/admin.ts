import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth';
import { ProfileService } from '../../core/services/profile';
import { ProductService } from '../../core/services/products';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Admin {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminAuth = inject(AdminAuthService);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);
  readonly catalog = inject(ProductService);
  readonly addedProduct = signal<string | null>(null);
  readonly formError = signal<string | null>(null);

  readonly productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    category: ['', [Validators.required, Validators.pattern(/\S/)]],
    price: [1, [Validators.required, Validators.min(0.01)]],
    stock: [1, [Validators.required, Validators.min(0)]],
    image: [''],
    color: ['#dfe7da', Validators.required],
  });

  addProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.formError.set('Enter a name, category, valid price, and whole-number stock.');
      return;
    }

    const details = this.productForm.getRawValue();
    if (!Number.isInteger(details.stock)) {
      this.formError.set('Stock must be a whole number.');
      return;
    }

    const product = this.catalog.add({
      name: details.name.trim(),
      category: details.category.trim(),
      price: details.price,
      stock: details.stock,
      image: details.image.trim() || 'images/baby-book.svg',
      color: details.color,
    });

    this.addedProduct.set(product.name);
    this.formError.set(null);
    this.productForm.reset({
      name: '',
      category: '',
      price: 1,
      stock: 1,
      image: '',
      color: '#dfe7da',
    });
  }

  logout(): void {
    this.adminAuth.logout();
    this.profileService.logoutShopper();
    void this.router.navigate(['/login']);
  }
}
