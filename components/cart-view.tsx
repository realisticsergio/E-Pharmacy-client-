'use client';

import Link from 'next/link';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { CartItemRow } from '@/components/cart-item-row';
import { CheckoutForm } from '@/components/checkout-form';
import { EmptyState, LoadError, SkeletonList } from '@/components/load-state';
import { ApiError } from '@/lib/api';
import { openAuthModal } from '@/lib/auth-modal';
import { getCartTotal, refreshCart, setCartQuantity } from '@/lib/cart';
import {
  EMPTY_CART_SNAPSHOT,
  getCartSnapshot,
  parseCart,
  subscribeToCart,
} from '@/lib/cart-storage';
import { formatPrice } from '@/lib/format';
import { getToken, subscribeToSession } from '@/lib/session';
import type { CartItem, Order } from '@/lib/types';
import { useApiData } from '@/lib/use-api-data';

export function CartView() {
  // `undefined` = not known yet (server render), `null` = guest.
  const token = useSyncExternalStore<string | null | undefined>(
    subscribeToSession,
    getToken,
    () => undefined,
  );

  if (token === undefined) return <CartSkeleton />;
  if (token === null) return <GuestCart />;
  // The key reloads the cart when another user logs in.
  return <UserCart key={token} />;
}

function CartSkeleton() {
  return (
    <div className="cart-layout">
      <div aria-hidden="true" className="checkout-panel skeleton" />
      <div className="cart-items">
        <SkeletonList count={2} className="cart-item" label="Loading cart…" />
      </div>
    </div>
  );
}

function GuestCart() {
  return (
    <EmptyState
      title="Log in to see your cart"
      message="Your cart is saved in your account. Log in to add medicine and place an order."
    >
      <div className="cart-actions">
        <button
          className="button button--green"
          type="button"
          onClick={() => openAuthModal()}
        >
          Log in
        </button>
        <button
          className="text-link"
          type="button"
          onClick={() => openAuthModal({ mode: 'register' })}
        >
          Create an account
        </button>
      </div>
    </EmptyState>
  );
}

function UserCart() {
  const { error, loading, retry } = useApiData(refreshCart);
  const snapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    () => EMPTY_CART_SNAPSHOT,
  );
  const items = useMemo(() => parseCart(snapshot), [snapshot]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  // Shown at page level: the form is gone once the cart is empty.
  const [orderWarning, setOrderWarning] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  if (loading) return <CartSkeleton />;
  if (error) {
    return (
      <LoadError
        title="Could not load your cart"
        message={error}
        onRetry={retry}
      />
    );
  }

  const updateQuantity = async (item: CartItem, quantity: number) => {
    setUpdatingId(item.product._id);
    setUpdateError('');
    try {
      await setCartQuantity(item.product._id, quantity);
      // The focused button was removed together with its row.
      if (quantity === 0) headingRef.current?.focus();
    } catch (cause) {
      const status = cause instanceof ApiError ? cause.status : 0;
      if (status === 404) {
        setUpdateError(`${item.product.name} is no longer available.`);
        await refreshCart().catch(() => undefined);
      } else {
        setUpdateError(
          `Could not update ${item.product.name}. Please try again.`,
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  if (order && !items.length) return <OrderConfirmation order={order} />;

  if (!items.length) {
    return (
      <>
        {orderWarning && (
          <p className="form-error" role="alert">
            {orderWarning}
          </p>
        )}
        <EmptyState
          title="Your cart is empty"
          message="Add medicine from the catalog to see it here."
        >
          <Link className="button button--green" href="/medicine">
            Browse medicine
          </Link>
        </EmptyState>
      </>
    );
  }

  const busy = updatingId !== null || submitting;

  return (
    <div className="cart-layout">
      <CheckoutForm
        total={getCartTotal(items)}
        disabled={updatingId !== null}
        onSubmittingChange={setSubmitting}
        onOrdered={setOrder}
        onUncertain={setOrderWarning}
      />

      <section className="cart-items" aria-busy={updatingId !== null}>
        <h2 className="visually-hidden" ref={headingRef} tabIndex={-1}>
          Your products
        </h2>
        {updateError && (
          <p className="form-error" role="alert">
            {updateError}
          </p>
        )}
        {items.map((item) => (
          <CartItemRow
            key={item.product._id}
            item={item}
            disabled={busy}
            onChange={(quantity) => void updateQuantity(item, quantity)}
          />
        ))}
      </section>
    </div>
  );
}

function OrderConfirmation({ order }: { order: Order }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="empty-state empty-state--compact" role="status">
      <h2 ref={headingRef} tabIndex={-1}>
        Thank you! Your order has been placed.
      </h2>
      {order._id && <p className="order-number">Order number: {order._id}</p>}
      <p>
        Total: <strong>৳{formatPrice(order.totalAmount)}</strong>
      </p>
      <Link className="button button--green" href="/medicine">
        Continue shopping
      </Link>
    </div>
  );
}
