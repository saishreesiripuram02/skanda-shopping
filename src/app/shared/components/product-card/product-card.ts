import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart';
import { OrdersService } from '../../../core/services/orders';
import type { Product } from '../../../core/services/products';
import { WishlistService } from '../../../core/services/wishlist';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly orders = inject(OrdersService);
  readonly remaining = computed(() => {
    const product = this.product();
    const inCart = this.cart.items().find((item) => item.id === product.id)?.quantity ?? 0;
    return Math.max(product.stock - this.orders.reservedQuantity(product.id) - inCart, 0);
  });

  addToCart(): void {
    const product = this.product();
    const availableStock = Math.max(product.stock - this.orders.reservedQuantity(product.id), 0);
    this.cart.add(product, availableStock);
  }

  toggleWishlist(): void {
    this.wishlist.toggle(this.product().id);
  }
}
