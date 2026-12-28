import { computed, Injectable, signal } from '@angular/core';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);
  readonly count = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.price * item.quantity, 0));

  add(product: Omit<CartItem, 'quantity'>, stock?: number): void {
    this.items.update((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        if (stock !== undefined && existing.quantity >= stock) {
          return items;
        }
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      if (stock === 0) {
        return items;
      }
      return [...items, { ...product, quantity: 1 }];
    });
  }

  updateQuantity(id: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(id);
      return;
    }
    this.items.update((items) =>
      items.map((item) => item.id === id ? { ...item, quantity } : item),
    );
  }

  remove(id: number): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
  }
}
