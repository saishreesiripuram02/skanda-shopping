import { computed, Injectable, signal } from '@angular/core';

const WISHLIST_STORAGE_KEY = 'skanda-wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  readonly ids = signal(this.loadIds());
  readonly count = computed(() => this.ids().length);

  has(productId: number): boolean {
    return this.ids().includes(productId);
  }

  toggle(productId: number): void {
    this.ids.update((ids) => ids.includes(productId)
      ? ids.filter((id) => id !== productId)
      : [...ids, productId]);
    this.save();
  }

  private loadIds(): number[] {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      if (Array.isArray(parsed) && parsed.every((id) => typeof id === 'number' && Number.isInteger(id))) {
        return [...new Set(parsed)];
      }
      if (stored) {
        console.warn('Saved wishlist items were invalid; starting with an empty wishlist.');
      }
    } catch (error) {
      console.warn('Unable to load saved wishlist items.', error);
    }

    return [];
  }

  private save(): void {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(this.ids()));
    } catch (error) {
      console.error('Unable to save wishlist items.', error);
    }
  }
}
