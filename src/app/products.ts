import { Injectable, signal } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  price: number;
  color: string;
  category: string;
  stock: number;
  image: string;
}

const PRODUCTS_STORAGE_KEY = 'skanda-products';
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Rainbow stacker',
    price: 32,
    color: '#c9dfd2',
    category: 'Toys & play',
    stock: 3,
    image: 'images/rainbow-stacker.svg',
  },
  {
    id: 2,
    name: 'First words board book',
    price: 16,
    color: '#efd6a8',
    category: 'Books & play',
    stock: 5,
    image: 'images/baby-book.svg',
  },
  {
    id: 3,
    name: 'Gentle flow bottle',
    price: 18,
    color: '#b9d8e8',
    category: 'Nursing & feeding',
    stock: 8,
    image: 'images/milk-bottle.svg',
  },
  {
    id: 4,
    name: 'Wooden feeding chair',
    price: 149,
    color: '#dcc8a8',
    category: 'Furniture',
    stock: 4,
    image: 'images/feeding-chair.svg',
  },
  {
    id: 5,
    name: 'Cloud cuddle blanket',
    price: 42,
    color: '#f0b8b0',
    category: 'Nursery',
    stock: 2,
    image: 'images/cuddle-blanket.svg',
  },
  {
    id: 6,
    name: 'Safari play set',
    price: 38,
    color: '#c9d6a7',
    category: 'Toys & play',
    stock: 6,
    image: 'images/safari-play-set.svg',
  },
  {
    id: 1001,
    name: 'Cozy cotton zip suit',
    price: 28,
    color: '#f4d8d0',
    category: 'Clothing & accessories',
    stock: 7,
    image: 'images/baby-clothes.svg',
  },
  {
    id: 1002,
    name: 'Everyday stroller',
    price: 189,
    color: '#dce6df',
    category: 'Strollers',
    stock: 3,
    image: 'images/stroller.svg',
  },
  {
    id: 1003,
    name: 'SafeNest infant car seat',
    price: 149,
    color: '#e3d5c4',
    category: 'Car seats',
    stock: 5,
    image: 'images/car-seat.svg',
  },
  {
    id: 1004,
    name: 'First weeks essentials kit',
    price: 42,
    color: '#eee1c9',
    category: 'Try-it kits',
    stock: 8,
    image: 'images/essentials-kit.svg',
  },
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly products = signal<Product[]>(this.loadProducts());

  add(product: Omit<Product, 'id'>): Product {
    const id = this.products().reduce((highestId, current) => Math.max(highestId, current.id), 0) + 1;
    const addedProduct = { ...product, id };

    this.products.update((products) => [...products, addedProduct]);
    this.saveProducts();
    return addedProduct;
  }

  private loadProducts(): Product[] {
    try {
      const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (!stored) {
        return DEFAULT_PRODUCTS.map((product) => ({ ...product }));
      }

      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.every(isProduct)) {
        const defaultIds = new Set(DEFAULT_PRODUCTS.map((product) => product.id));
        const adminProducts = parsed.filter((product) => !defaultIds.has(product.id));
        return [...DEFAULT_PRODUCTS, ...adminProducts];
      }

      console.warn('Saved products were invalid; using the default catalog.');
    } catch (error) {
      console.warn('Unable to load saved products; using the default catalog.', error);
    }

    return DEFAULT_PRODUCTS.map((product) => ({ ...product }));
  }

  private saveProducts(): void {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(this.products()));
    } catch (error) {
      console.error('Unable to save products.', error);
    }
  }
}

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const product = value as Partial<Product>;
  return typeof product.id === 'number' &&
    Number.isInteger(product.id) &&
    typeof product.name === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    typeof product.color === 'string' &&
    typeof product.category === 'string' &&
    typeof product.stock === 'number' &&
    Number.isInteger(product.stock) &&
    typeof product.image === 'string';
}
