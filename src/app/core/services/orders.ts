import { Injectable, signal } from '@angular/core';
import type { CartItem } from './cart';

export type OrderStatus =
  | 'Order placed'
  | 'Preparing'
  | 'Shipped'
  | 'Out for delivery'
  | 'Delivered';

export interface PlacedOrder {
  id: string;
  placedAt: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
}

const ORDERS_STORAGE_KEY = 'skanda-orders';
export const ORDER_STAGES = [
  { status: 'Order placed', afterMs: 0 },
  { status: 'Preparing', afterMs: 30_000 },
  { status: 'Shipped', afterMs: 60_000 },
  { status: 'Out for delivery', afterMs: 90_000 },
  { status: 'Delivered', afterMs: 120_000 },
] as const satisfies ReadonlyArray<{ status: OrderStatus; afterMs: number }>;
const DELIVERY_DELAY_MS = ORDER_STAGES[ORDER_STAGES.length - 1].afterMs;
const DELIVERED_DISPLAY_MS = 5_000;
const ORDER_RETENTION_MS = DELIVERY_DELAY_MS + DELIVERED_DISPLAY_MS;

@Injectable({ providedIn: 'root' })
export class OrdersService {
  readonly orders = signal<PlacedOrder[]>(this.loadOrders());

  constructor() {
    const now = Date.now();
    const savedOrders = this.orders();
    const activeOrders = savedOrders
      .map((order) => this.updateStatusForElapsedTime(order, now))
      .filter((order): order is PlacedOrder => order !== null);

    const hasExpiredOrUpdatedOrders = activeOrders.length !== savedOrders.length ||
      activeOrders.some((order, index) => order.status !== savedOrders[index]?.status);
    if (hasExpiredOrUpdatedOrders) {
      this.orders.set(activeOrders);
      this.saveOrders();
    }

    activeOrders.forEach((order) => this.scheduleOrder(order));
  }

  place(items: CartItem[], total: number): PlacedOrder {
    const order: PlacedOrder = {
      id: `SK-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 6)}`,
      placedAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item })),
      total,
      status: 'Order placed',
    };

    this.orders.update((orders) => [order, ...orders]);
    this.saveOrders();
    this.scheduleOrder(order);
    return order;
  }

  reservedQuantity(productId: number): number {
    return this.orders()
      .filter((order) => order.status !== 'Delivered')
      .flatMap((order) => order.items)
      .filter((item) => item.id === productId)
      .reduce((quantity, item) => quantity + item.quantity, 0);
  }

  private loadOrders(): PlacedOrder[] {
    try {
      const stored = localStorage.getItem(ORDERS_STORAGE_KEY);
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(isPlacedOrder);
    } catch (error) {
      console.warn('Unable to load saved order history.', error);
      return [];
    }
  }

  private updateStatusForElapsedTime(order: PlacedOrder, now: number): PlacedOrder | null {
    const age = now - Date.parse(order.placedAt);
    if (age >= ORDER_RETENTION_MS) {
      return null;
    }

    return { ...order, status: this.statusForAge(age) };
  }

  private scheduleOrder(order: PlacedOrder): void {
    const age = Date.now() - Date.parse(order.placedAt);
    const nextStage = ORDER_STAGES.find((stage) => stage.afterMs > age);
    if (!nextStage) {
      setTimeout(() => this.removeOrder(order.id), Math.max(ORDER_RETENTION_MS - age, 0));
      return;
    }

    setTimeout(() => {
      const updatedOrder = { ...order, status: nextStage.status };
      this.orders.update((orders) => orders.map((current) =>
        current.id === order.id ? updatedOrder : current,
      ));
      this.saveOrders();
      this.scheduleOrder(updatedOrder);
    }, Math.max(nextStage.afterMs - age, 0));
  }

  private statusForAge(age: number): OrderStatus {
    let status: OrderStatus = 'Order placed';
    for (const stage of ORDER_STAGES) {
      if (age < stage.afterMs) {
        break;
      }
      status = stage.status;
    }
    return status;
  }

  private removeOrder(orderId: string): void {
    this.orders.update((orders) => orders.filter((order) => order.id !== orderId));
    this.saveOrders();
  }

  private saveOrders(): void {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(this.orders()));
    } catch (error) {
      console.error('Unable to save order history.', error);
    }
  }
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STAGES.some((stage) => stage.status === value);
}

function isPlacedOrder(value: unknown): value is PlacedOrder {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const order = value as Partial<PlacedOrder>;
  return typeof order.id === 'string' &&
    typeof order.placedAt === 'string' &&
    Number.isFinite(Date.parse(order.placedAt)) &&
    Array.isArray(order.items) &&
    order.items.every(isCartItem) &&
    typeof order.total === 'number' &&
    Number.isFinite(order.total) &&
    isOrderStatus(order.status);
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Partial<CartItem>;
  return typeof item.id === 'number' &&
    Number.isInteger(item.id) &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0;
}
