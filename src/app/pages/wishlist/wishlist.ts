import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { ProductService } from '../../core/services/products';
import { WishlistService } from '../../core/services/wishlist';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, ProductCard],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Wishlist {
  readonly wishlist = inject(WishlistService);
  private readonly catalog = inject(ProductService);
  readonly products = computed(() => {
    const savedIds = new Set(this.wishlist.ids());
    return this.catalog.products().filter((product) => savedIds.has(product.id));
  });
}
