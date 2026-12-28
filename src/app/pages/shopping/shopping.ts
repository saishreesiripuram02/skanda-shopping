import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { CartService } from '../../core/services/cart';
import { OrdersService } from '../../core/services/orders';
import { ProductService } from '../../core/services/products';
import type { Product } from '../../core/services/products';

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

const COLOR_LABELS: Readonly<Record<string, string>> = {
  '#c9dfd2': 'Soft mint',
  '#efd6a8': 'Butter yellow',
  '#b9d8e8': 'Sky blue',
  '#dcc8a8': 'Warm beige',
  '#f0b8b0': 'Blush pink',
  '#c9d6a7': 'Leaf green',
  '#f4d8d0': 'Pale pink',
  '#dce6df': 'Soft sage',
  '#e3d5c4': 'Oat beige',
  '#eee1c9': 'Warm cream',
};

@Component({
  selector: 'app-shopping',
  imports: [ProductCard],
  templateUrl: './shopping.html',
  styleUrl: './shopping.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shopping {
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly orders = inject(OrdersService);
  private readonly catalog = inject(ProductService);
  readonly products = this.catalog.products;
  readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly selectedCategory = signal(this.route.snapshot.queryParamMap.get('category') ?? 'All');
  readonly searchTerm = computed(() => this.queryParams().get('q')?.trim().toLowerCase() ?? '');
  readonly categories = computed(() => [
    'All',
    ...new Set([...STORE_CATEGORIES, ...this.products().map((product) => product.category)]),
  ]);
  readonly colors = computed(() =>
    [...new Set(this.products().map((product) => product.color))]
      .map((value) => ({ value, label: COLOR_LABELS[value.toLowerCase()] ?? `Other shade (${value})` })),
  );
  readonly priceCeiling = computed(() => Math.max(...this.products().map((product) => product.price), 0));
  readonly selectedMaxPrice = signal<number | null>(null);
  readonly selectedColor = signal('');
  readonly selectedAvailability = signal<'all' | 'available' | 'sold-out'>('all');
  readonly filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const searchTerm = this.searchTerm();
    const maxPrice = this.selectedMaxPrice();
    const color = this.selectedColor();
    const availability = this.selectedAvailability();
    return this.products().filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const matchesSearch = !searchTerm ||
        `${product.name} ${product.category}`.toLowerCase().includes(searchTerm);
      const matchesPrice = maxPrice === null || product.price <= maxPrice;
      const matchesColor = !color || product.color === color;
      const remaining = this.remaining(product);
      const matchesAvailability = availability === 'all' ||
        (availability === 'available' ? remaining > 0 : remaining === 0);
      return matchesCategory && matchesSearch && matchesPrice && matchesColor && matchesAvailability;
    });
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.selectedCategory.set(params.get('category') ?? 'All');
    });
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category === 'All' ? null : category },
      queryParamsHandling: 'merge',
    });
  }

  setMaxPrice(value: string): void {
    const maxPrice = Number(value);
    this.selectedMaxPrice.set(Number.isFinite(maxPrice) && maxPrice < this.priceCeiling() ? maxPrice : null);
  }

  setAvailability(value: string): void {
    if (value === 'all' || value === 'available' || value === 'sold-out') {
      this.selectedAvailability.set(value);
    }
  }

  remaining(product: Product): number {
    const inCart = this.cart.items().find((item) => item.id === product.id)?.quantity ?? 0;
    return Math.max(product.stock - this.orders.reservedQuantity(product.id) - inCart, 0);
  }

  clearFilters(): void {
    this.selectedMaxPrice.set(null);
    this.selectedColor.set('');
    this.selectedAvailability.set('all');
    this.selectedCategory.set('All');
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: null, q: null },
      queryParamsHandling: 'merge',
    });
  }
}
