'use client';

import { useForm } from 'react-hook-form';

import { FormField } from '@/components/form-field';
import { ApiError, getCheckoutErrorMessage } from '@/lib/api';
import { emailRules, nameRules, phoneRules } from '@/lib/auth-validation';
import { placeOrder, refreshCart } from '@/lib/cart';
import { addressRules, PAYMENT_OPTIONS } from '@/lib/checkout-validation';
import { formatPrice } from '@/lib/format';
import { getStoredUser } from '@/lib/session';
import type { CheckoutValues, Order } from '@/lib/types';

interface CheckoutFormProps {
  total: number;
  /** The cart is being changed; the order would not match the screen. */
  disabled: boolean;
  onSubmittingChange: (submitting: boolean) => void;
  onOrdered: (order: Order) => void;
  /** The cart turned out empty after a failed request. */
  onUncertain: (message: string) => void;
}

function getDefaultValues(): CheckoutValues {
  const user = getStoredUser();
  return {
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    address: '',
    paymentMethod: 'Cash On Delivery',
  };
}

export function CheckoutForm({
  total,
  disabled,
  onSubmittingChange,
  onOrdered,
  onUncertain,
}: CheckoutFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    mode: 'onTouched',
    defaultValues: getDefaultValues(),
  });

  const handleFailure = async (error: unknown) => {
    const status = error instanceof ApiError ? error.status : null;
    // An expired session switches the whole page to the guest view.
    if (status === 401) return;

    let message = getCheckoutErrorMessage(error);
    // Without a response the order may still have been created, and a 400 may
    // mean the cart was emptied elsewhere: check before inviting a retry.
    if (status === 0 || status === 400) {
      try {
        const cart = await refreshCart();
        if (!cart.items.length) {
          onUncertain(
            status === 0
              ? 'The server did not confirm your order, but your cart is now empty, so the order was probably placed. Please do not order again before checking with us.'
              : 'The order was not placed because your cart is empty.',
          );
          return;
        }
        if (status === 0) {
          message =
            'The server did not respond and your cart is unchanged. Please try again in a moment.';
        }
      } catch {
        if (status === 0) {
          message =
            'We could not confirm whether your order was placed. Reload the page and check your cart before trying again.';
        }
      }
    }
    setError('root.server', { message });
  };

  const onSubmit = async (values: CheckoutValues) => {
    onSubmittingChange(true);
    try {
      onOrdered(await placeOrder(values));
    } catch (error) {
      await handleFailure(error);
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      className="checkout-panel"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <section className="checkout-section">
        <h2>Enter shipping info</h2>
        <p className="checkout-section__lead">
          Enter your delivery address where you get the product. You can also
          send any other location where you send the products.
        </p>
        <div className="checkout-fields">
          <div className="checkout-field">
            <label htmlFor="checkout-name">Name</label>
            <FormField
              id="checkout-name"
              registration={register('name', nameRules)}
              error={errors.name}
              type="text"
              autoComplete="name"
              placeholder="Enter text"
            />
          </div>
          <div className="checkout-field">
            <label htmlFor="checkout-email">Email</label>
            <FormField
              id="checkout-email"
              registration={register('email', emailRules)}
              error={errors.email}
              type="email"
              autoComplete="email"
              placeholder="Enter text"
            />
          </div>
          <div className="checkout-field">
            <label htmlFor="checkout-phone">Phone</label>
            <FormField
              id="checkout-phone"
              registration={register('phone', phoneRules)}
              error={errors.phone}
              type="tel"
              autoComplete="tel"
              placeholder="Enter text"
            />
          </div>
          <div className="checkout-field">
            <label htmlFor="checkout-address">Address</label>
            <FormField
              id="checkout-address"
              registration={register('address', addressRules)}
              error={errors.address}
              type="text"
              autoComplete="street-address"
              placeholder="Enter text"
            />
          </div>
        </div>
      </section>

      <section className="checkout-section">
        <h2 id="checkout-payment">Payment method</h2>
        <p className="checkout-section__lead">
          You can pay us in a multiple way in our payment gateway system.
        </p>
        <div
          className="checkout-payment"
          role="radiogroup"
          aria-labelledby="checkout-payment"
        >
          {PAYMENT_OPTIONS.map(({ value, label }) => (
            <label className="checkout-radio" key={value}>
              <input
                type="radio"
                value={value}
                {...register('paymentMethod')}
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="checkout-section">
        <h2>Order details</h2>
        <p className="checkout-section__lead">
          Shipping and additional costs are calculated based on values you have
          entered.
        </p>
        <div className="checkout-total">
          <span>Total:</span>
          <strong>৳ {formatPrice(total)}</strong>
        </div>
        {errors.root?.server && (
          <div className="form-error" role="alert">
            {errors.root.server.message}
          </div>
        )}
        <button className="checkout-submit" disabled={disabled || isSubmitting}>
          {isSubmitting ? 'Placing order…' : 'Place order'}
        </button>
      </section>
    </form>
  );
}
