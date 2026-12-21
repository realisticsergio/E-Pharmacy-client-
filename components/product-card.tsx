'use client';

import Image from 'next/image';
import Link from 'next/link';

import { authorizedRequest } from '@/lib/api';
import { isLoggedIn, openAuthModal } from '@/lib/auth-modal';
import { formatPrice } from '@/lib/format';
import type { CartItem, Product } from '@/lib/types';
import { canOptimizeImage } from '@/lib/images';

function readCart(): CartItem[] {
  try {
    return JSON.parse(
      window.localStorage.getItem('epharmacy_demo_cart') ?? '[]',
    ) as CartItem[];
  } catch {
    return [];
  }
}

export function ProductCard({ product }: { product: Product }) {
  const addToCart = async () => {
    if (!isLoggedIn()) {
      openAuthModal({ onSuccess: () => void addToCart() });
      return;
    }

    const cart = readCart();
    const existing = cart.find((item) => item.product._id === product._id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ product, quantity: 1 });
    }

    window.localStorage.setItem('epharmacy_demo_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('epharmacy-cart-change'));

    if (
      !product._id.startsWith('demo-') &&
      window.localStorage.getItem('epharmacy_access_token')
    ) {
      try {
        await authorizedRequest('/cart/update', {
          method: 'PUT',
          body: JSON.stringify({
            productId: product._id,
            quantity: existing?.quantity ?? 1,
          }),
        });
      } catch {
        // The local cart keeps the visual demo usable when the API is offline.
      }
    }
  };

  return (
    <article className="product-card">
      <Link className="product-card__image" href={`/medicine/${product._id}`}>
        <Image
          src={product.photo}
          alt={product.name}
          width={280}
          height={280}
          sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 280px"
          unoptimized={!canOptimizeImage(product.photo)}
        />
      </Link>
      <div className="product-card__body">
        <div className="product-card__text">
          <h3 title={product.name}>{product.name}</h3>
          <p>{product.supplier || product.brand}</p>
        </div>
        <strong className="product-card__price">
          ৳{formatPrice(product.price)}
        </strong>
        <div className="product-card__actions">
          <button type="button" onClick={addToCart}>
            Add to cart
          </button>
          <Link href={`/medicine/${product._id}`}>Details</Link>
        </div>
      </div>
    </article>
  );
}
