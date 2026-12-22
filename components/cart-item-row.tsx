import Link from 'next/link';

import { ProductImage } from '@/components/product-image';
import { getItemSubtotal, getMaxQuantity } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import type { CartItem } from '@/lib/types';

interface CartItemRowProps {
  item: CartItem;
  disabled: boolean;
  /** Receives the new absolute quantity; 0 removes the product. */
  onChange: (quantity: number) => void;
}

export function CartItemRow({ item, disabled, onChange }: CartItemRowProps) {
  const { product, quantity } = item;

  return (
    <article className="cart-item">
      <div className="cart-item__image">
        <ProductImage
          src={product.photo}
          alt={product.name}
          width={122}
          height={133}
        />
      </div>
      <div className="cart-item__main">
        <div className="cart-item__text">
          <h3 title={product.name}>
            <Link href={`/medicine/${product._id}`}>{product.name}</Link>
          </h3>
          {product.supplier && <p>{product.supplier}</p>}
        </div>
        <span className="cart-item__price">
          ৳ {formatPrice(getItemSubtotal(item))}
        </span>
        <div className="cart-item__controls">
          {/* Figma puts "+" before the number. */}
          <div className="cart-quantity">
            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              disabled={disabled || quantity >= getMaxQuantity(product)}
              onClick={() => onChange(quantity + 1)}
            />
            <span aria-live="polite">{quantity}</span>
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              disabled={disabled}
              onClick={() => onChange(quantity - 1)}
            />
          </div>
          <button
            className="cart-item__remove"
            type="button"
            aria-label={`Remove ${product.name}`}
            disabled={disabled}
            onClick={() => onChange(0)}
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
