import { ApiError, checkout, getCart, updateCartItem } from './api';
import { saveCart } from './cart-storage';
import { getToken } from './session';
import type { Cart, CartItem, CheckoutValues, Product } from './types';

/** The API rejects larger quantities per product. */
export const MAX_QUANTITY = 99;

/** The most units of a product that can be ordered. */
export function getMaxQuantity(product: Product) {
  return Math.min(MAX_QUANTITY, product.stock ?? MAX_QUANTITY);
}

const round2 = (value: number) => Math.round(value * 100) / 100;

export function getItemSubtotal({ product, quantity }: CartItem) {
  return round2(product.price * quantity);
}

/** Same rounding as the server's `totalAmount`. */
export function getCartTotal(items: CartItem[]) {
  return round2(items.reduce((sum, item) => sum + getItemSubtotal(item), 0));
}

// The server cart is the source of truth. All cart requests run one after
// another: overlapping ones could lose an update (adding reads the quantity
// and writes back an absolute one) or store an older response last.
let queue: Promise<unknown> = Promise.resolve();

type SaveItems = (items: CartItem[]) => void;

function enqueue<T>(task: (save: SaveItems) => Promise<T>): Promise<T> {
  const token = getToken();

  const run = queue.then(() => {
    // The user logged out or switched accounts while this was waiting.
    if (getToken() !== token) {
      throw new ApiError('Please log in to continue.', 401);
    }
    // A late response must not refill the cart after a logout.
    return task((items) => {
      if (getToken() === token) saveCart(items);
    });
  });
  // A failed request must not block the next ones.
  queue = run.catch(() => undefined);
  return run;
}

/** Loads the server cart into the local copy. */
export function refreshCart(): Promise<Cart> {
  return enqueue(async (save) => {
    const cart = await getCart();
    save(cart.items);
    return cart;
  });
}

/** Sets the absolute quantity; 0 removes the product. */
export function setCartQuantity(productId: string, quantity: number) {
  return enqueue(async (save) => {
    const cart = await updateCartItem(productId, quantity);
    save(cart.items);
    return cart;
  });
}

/** Units really added: fewer than requested (or 0) at the maximum. */
export type AddedQuantity = number;

export function addToCart(product: Product, quantity: number) {
  return enqueue(async (save): Promise<AddedQuantity> => {
    const cart = await getCart();
    const current =
      cart.items.find((item) => item.product._id === product._id)?.quantity ??
      0;
    const next = Math.min(current + quantity, getMaxQuantity(product));

    if (next <= current) {
      save(cart.items);
      return 0;
    }

    const updated = await updateCartItem(product._id, next);
    save(updated.items);
    return next - current;
  });
}

/** Turns the server cart into an order; the server empties the cart. */
export function placeOrder(values: CheckoutValues) {
  return enqueue(async (save) => {
    const order = await checkout(values);
    save([]);
    return order;
  });
}
