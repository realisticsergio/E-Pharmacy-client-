import { getCart, updateCartItem } from './api';
import type { CartItem, Product } from './types';

// The server cart is the source of truth for "Add to cart". localStorage keeps
// a copy of the last known cart for the header badge and the cart page.
const CART_KEY = 'epharmacy_demo_cart';
const CART_CHANGE_EVENT = 'epharmacy-cart-change';

export const EMPTY_CART_SNAPSHOT = '[]';

/** The API rejects larger quantities per product. */
export const MAX_QUANTITY = 99;

/** Raw string, so `useSyncExternalStore` gets a stable snapshot. */
export function getCartSnapshot() {
  return window.localStorage.getItem(CART_KEY) ?? EMPTY_CART_SNAPSHOT;
}

export function parseCart(snapshot: string): CartItem[] {
  try {
    const items: unknown = JSON.parse(snapshot);
    return Array.isArray(items)
      ? (items as CartItem[]).filter(
          (item) => item?.product && Number.isFinite(item.quantity),
        )
      : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

export function subscribeToCart(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(CART_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CART_CHANGE_EVENT, callback);
  };
}

/** The most units of a product that can be ordered. */
export function getMaxQuantity(product: Product) {
  return Math.min(MAX_QUANTITY, product.stock ?? MAX_QUANTITY);
}

/** Units really added: fewer than requested (or 0) at the maximum. */
export type AddedQuantity = number;

// Adding reads the server quantity and writes back a new absolute one, so two
// overlapping additions would lose one of them. They run one after another.
let queue: Promise<unknown> = Promise.resolve();

export function addToCart(product: Product, quantity: number) {
  const task = async (): Promise<AddedQuantity> => {
    const cart = await getCart();
    const current =
      cart.items.find((item) => item.product._id === product._id)?.quantity ??
      0;
    const next = Math.min(current + quantity, getMaxQuantity(product));

    if (next <= current) {
      saveCart(cart.items);
      return 0;
    }

    const updated = await updateCartItem(product._id, next);
    saveCart(updated.items);
    return next - current;
  };

  const run = queue.then(task);
  // A failed addition must not block the next ones.
  queue = run.catch(() => undefined);
  return run;
}
