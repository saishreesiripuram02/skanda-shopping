import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CartService } from '../../cart';
import { OrdersService } from '../../orders';
import { ProductService } from '../../products';
import type { Product } from '../../products';

const STORE_CATEGORIES = [
  'Clothing & accessories',
  'Nursery',
  'Furniture',
  'Nursing & feeding',
  'Toys & play',
  'Strollers',
  'Car seats',
  'Try-it kits',
  'Books & play',
];

@Component({
  selector: 'app-shopping',
  templateUrl: './shopping.html',
  styleUrl: './shopping.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shopping {
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrdersService);
  private readonly catalog = inject(ProductService);
  readonly products = this.catalog.products;
  readonly selectedCategory = signal(this.route.snapshot.queryParamMap.get('category') ?? 'All');
  readonly categories = computed(() => [
    'All',
    ...new Set([...STORE_CATEGORIES, ...this.products().map((product) => product.category)]),
  ]);
  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    return category === 'All'
      ? this.products()
      : this.products().filter((product) => product.category === category);
  });

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  remaining(product: Product): number {
    const inCart = this.cart.items().find((item) => item.id === product.id)?.quantity ?? 0;
    return Math.max(product.stock - this.orders.reservedQuantity(product.id) - inCart, 0);
  }

  addToCart(product: Product): void {
    const availableStock = Math.max(product.stock - this.orders.reservedQuantity(product.id), 0);
    this.cart.add(product, availableStock);
  }
}
