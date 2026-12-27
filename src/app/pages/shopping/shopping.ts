import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CartService } from '../../cart';

interface Product {
  id: number;
  name: string;
  price: number;
  color: string;
  category: string;
  stock: number;
  image: string;
}

@Component({
  selector: 'app-shopping',
  templateUrl: './shopping.html',
  styleUrl: './shopping.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shopping {
  readonly cart = inject(CartService);
  readonly products: Product[] = [
    { id: 1, name: 'Rainbow stacker', price: 32, color: '#c9dfd2', category: 'Toys', stock: 3, image: '/images/rainbow-stacker.svg' },
    { id: 2, name: 'First words board book', price: 16, color: '#efd6a8', category: 'Baby books', stock: 5, image: '/images/baby-book.svg' },
    { id: 3, name: 'Soft milk bottle', price: 18, color: '#b9d8e8', category: 'Feeding', stock: 8, image: '/images/milk-bottle.svg' },
    { id: 4, name: 'Wooden feeding chair', price: 149, color: '#dcc8a8', category: 'Feeding', stock: 4, image: '/images/feeding-chair.svg' },
    { id: 5, name: 'Cloud cuddle blanket', price: 42, color: '#f0b8b0', category: 'Nursery', stock: 2, image: '/images/cuddle-blanket.svg' },
    { id: 6, name: 'Safari play set', price: 38, color: '#c9d6a7', category: 'Toys', stock: 6, image: '/images/safari-play-set.svg' },
  ];

  remaining(product: Product): number {
    const inCart = this.cart.items().find((item) => item.id === product.id)?.quantity ?? 0;
    return Math.max(product.stock - inCart, 0);
  }
}
