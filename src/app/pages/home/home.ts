import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/products';
import { ProductCard } from '../../shared/components/product-card/product-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly catalog = inject(ProductService);
  readonly products = this.catalog.products;
  readonly featuredProducts = computed(() => this.products().slice(0, 4));
  readonly newArrivals = computed(() => this.products().filter((product) => product.id > 1004).slice(-4).reverse());
  readonly categories = computed(() => {
    const categories = [
      { name: 'Clothing & accessories', label: 'Baby clothing' },
      { name: 'Try-it kits', label: 'Baby essentials' },
      { name: 'Nursing & feeding', label: 'Nursing & feeding' },
      { name: 'Nursery', label: 'Nursery' },
      { name: 'Toys & play', label: 'Toys & play' },
      { name: 'Strollers', label: 'Strollers' },
    ];

    return categories.flatMap((category) => {
      const product = this.products().find((item) => item.category === category.name);
      return product ? [{ ...category, product }] : [];
    });
  });

  subscribe(email: string): void {
    const subject = encodeURIComponent('Skanda Mart updates');
    const body = encodeURIComponent(`Please contact me at ${email.trim()} about Skanda Mart updates.`);
    window.location.href = `mailto:hello@skandashopping.com?subject=${subject}&body=${body}`;
  }
}
