import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CartService } from '../../core/services/cart';
import { OrdersService } from '../../core/services/orders';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { ProductService } from '../../core/services/products';
import { WishlistService } from '../../core/services/wishlist';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, ProductCard],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrdersService);
  private readonly catalog = inject(ProductService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  readonly routeParams = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly quantity = signal(1);
  readonly addedQuantity = signal(0);
  readonly added = signal(false);
  readonly product = computed(() => {
    const id = Number(this.routeParams().get('id'));
    return Number.isInteger(id) ? this.catalog.products().find((item) => item.id === id) ?? null : null;
  });
  readonly remaining = computed(() => {
    const product = this.product();
    if (!product) {
      return 0;
    }
    const inCart = this.cart.items().find((item) => item.id === product.id)?.quantity ?? 0;
    return Math.max(product.stock - this.orders.reservedQuantity(product.id) - inCart, 0);
  });
  readonly relatedProducts = computed(() => {
    const current = this.product();
    return current
      ? this.catalog.products().filter((item) => item.id !== current.id && item.category === current.category).slice(0, 4)
      : [];
  });

  adjustQuantity(amount: number): void {
    this.quantity.update((quantity) => Math.max(1, Math.min(quantity + amount, this.remaining())));
    this.added.set(false);
  }

  toggleWishlist(): void {
    const product = this.product();
    if (product) {
      this.wishlist.toggle(product.id);
    }
  }

  addToCart(): void {
    const product = this.product();
    const selectedQuantity = this.quantity();
    if (!product || this.remaining() < selectedQuantity) {
      return;
    }

    const stockLimit = Math.max(product.stock - this.orders.reservedQuantity(product.id), 0);
    for (let index = 0; index < selectedQuantity; index += 1) {
      this.cart.add(product, stockLimit);
    }
    this.addedQuantity.set(selectedQuantity);
    this.quantity.set(Math.max(Math.min(selectedQuantity, this.remaining()), 1));
    this.added.set(true);
  }
}
