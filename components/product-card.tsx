'use client';

import Link from 'next/link';

import { ProductImage } from '@/components/product-image';
import { useAddToCart } from '@/components/use-add-to-cart';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const cart = useAddToCart(product);
  const href = `/medicine/${product._id}`;

  return (
    <article className="product-card">
      <Link className="product-card__image" href={href}>
        <ProductImage
          src={product.photo}
          alt={product.name}
          width={280}
          height={280}
          sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 280px"
        />
      </Link>
      <div className="product-card__body">
        <div className="product-card__text">
          <h3 title={product.name}>{product.name}</h3>
          <p>{product.supplier || product.brand || product.category}</p>
        </div>
        <strong className="product-card__price">
          ৳{formatPrice(product.price)}
        </strong>
        <div className="product-card__actions">
          <button
            type="button"
            disabled={cart.disabled}
            onClick={() => void cart.add(1)}
          >
            {cart.label}
          </button>
          <Link href={href}>Details</Link>
        </div>
      </div>
      {cart.message && (
        <p className="cart-message" aria-hidden="true">
          {cart.message}
        </p>
      )}
      <span className="visually-hidden" role="status">
        {cart.status}
      </span>
    </article>
  );
}
