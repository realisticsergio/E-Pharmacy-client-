'use client';

import { useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/api';
import { isLoggedIn, openAuthModal } from '@/lib/auth-modal';
import { addToCart } from '@/lib/cart';
import type { Product } from '@/lib/types';

type AddState = 'idle' | 'adding' | 'added' | 'limit' | 'error';

const ADDED_MESSAGE_MS = 1800;

const LABELS: Record<AddState, string> = {
  idle: 'Add to cart',
  adding: 'Adding…',
  added: 'Added ✓',
  limit: 'Add to cart',
  error: 'Add to cart',
};

/**
 * "Add to cart" for product cards and the details page. Guests, and users
 * whose session has expired, get the auth modal; the product is added after
 * they log in.
 */
export function useAddToCart(product: Product) {
  const [state, setState] = useState<AddState>('idle');
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);
  // `disabled` applies only after a re-render; this also stops a second click
  // dispatched before it.
  const pending = useRef(false);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const add = async (quantity: number) => {
    if (pending.current) return;
    window.clearTimeout(timer.current);
    setMessage('');

    const askToLogIn = () => {
      pending.current = false;
      setState('idle');
      openAuthModal({ onSuccess: () => void add(quantity) });
    };

    if (!isLoggedIn()) {
      askToLogIn();
      return;
    }

    pending.current = true;
    setState('adding');
    try {
      const added = await addToCart(product, quantity);
      if (added === 0) {
        setState('limit');
        setMessage('Your cart already has the maximum available.');
      } else {
        setState('added');
        if (added < quantity) {
          setMessage(`Only ${added} more could be added to your cart.`);
        }
        timer.current = window.setTimeout(
          () => setState('idle'),
          ADDED_MESSAGE_MS,
        );
      }
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 401) {
        askToLogIn();
        return;
      }
      setState('error');
      setMessage(
        status === 404
          ? 'This product is no longer available.'
          : 'Could not add to cart. Please try again.',
      );
    } finally {
      pending.current = false;
    }
  };

  return {
    add,
    disabled: outOfStock || state === 'adding',
    label: outOfStock ? 'Out of stock' : LABELS[state],
    message,
    /** Screen reader text; the button label alone is not announced. */
    status:
      message || (state === 'added' ? `${product.name} added to cart` : ''),
  };
}
