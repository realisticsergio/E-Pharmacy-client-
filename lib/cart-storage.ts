import type { CartItem } from './types';

// localStorage copy of the last known server cart, for the header badge and
// the cart page. No imports from the API or session modules, so both can use it.
const CART_KEY = 'epharmacy_demo_cart';
const CART_CHANGE_EVENT = 'epharmacy-cart-change';

export const EMPTY_CART_SNAPSHOT = '[]';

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

/** Forgets the local copy (logout, expired session, another user). */
export function clearStoredCart() {
  if (window.localStorage.getItem(CART_KEY) === null) return;
  window.localStorage.removeItem(CART_KEY);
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
