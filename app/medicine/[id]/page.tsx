'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ProductCard } from '@/components/product-card';
import { ApiError, getProduct, getProducts } from '@/lib/api';
import { demoProducts } from '@/lib/demo-data';
import { isLoggedIn, openAuthModal } from '@/lib/auth-modal';
import { formatPrice, formatRating } from '@/lib/format';
import type { CartItem, Product } from '@/lib/types';
import { canOptimizeImage } from '@/lib/images';

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const demoProduct = demoProducts.find((item) => item._id === params.id);
  const [product, setProduct] = useState<Product | null>(demoProduct ?? null);
  const [state, setState] = useState<LoadState>(
    demoProduct ? 'ready' : 'loading',
  );
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (demoProduct) return;
    let cancelled = false;

    getProduct(params.id)
      .then((item) => {
        if (cancelled) return;
        setProduct(item);
        setState('ready');
        return getProducts({ category: item.category, limit: 4 }).then(
          (response) => {
            if (!cancelled) {
              setRelated(
                response.products
                  .filter((other) => other._id !== item._id)
                  .slice(0, 3),
              );
            }
          },
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        // 400 = malformed ObjectId, 404 = no such product.
        const status = error instanceof ApiError ? error.status : 0;
        setState(status === 400 || status === 404 ? 'not-found' : 'error');
      });

    return () => {
      cancelled = true;
    };
  }, [params.id, demoProduct]);

  if (!product) {
    return (
      <main className="details-page">
        <div className="container empty-state">
          {state === 'loading' ? (
            <p>Loading product…</p>
          ) : (
            <>
              <h2>
                {state === 'not-found'
                  ? 'Product not found'
                  : 'Could not load this product'}
              </h2>
              <p>
                {state === 'not-found'
                  ? 'The product may have been removed or the link is wrong.'
                  : 'Please check your connection and try again.'}
              </p>
              <Link className="text-link" href="/medicine">
                Back to catalog
              </Link>
            </>
          )}
        </div>
      </main>
    );
  }

  const rating = formatRating(product.rating);
  const relatedProducts = demoProduct ? demoProducts.slice(1, 4) : related;

  const addToCart = () => {
    if (!product) return;
    if (!isLoggedIn()) {
      openAuthModal({ onSuccess: addToCart });
      return;
    }

    let cart: CartItem[] = [];
    try {
      cart = JSON.parse(
        window.localStorage.getItem('epharmacy_demo_cart') ?? '[]',
      ) as CartItem[];
    } catch {
      cart = [];
    }

    const existing = cart.find((item) => item.product._id === product._id);
    if (existing) existing.quantity += quantity;
    else cart.push({ product, quantity });

    window.localStorage.setItem('epharmacy_demo_cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('epharmacy-cart-change'));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <main className="details-page">
      <div className="container breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/medicine">Medicine</Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </div>

      <section className="container product-details">
        <div className="product-details__image">
          {product.discount > 0 && (
            <span className="discount-badge">-{product.discount}%</span>
          )}
          <Image
            src={product.photo}
            alt={product.name}
            width={520}
            height={480}
            sizes="(max-width: 900px) 100vw, 520px"
            unoptimized={!canOptimizeImage(product.photo)}
            priority
          />
        </div>
        <div className="product-details__copy">
          <span className="category-label">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-details__supplier">
            Supplied by {product.supplier || product.brand}
          </p>
          {rating && (
            <div className="rating-row">
              <span>★★★★★</span>
              <strong>{rating}</strong>
            </div>
          )}
          <div className="product-details__price">
            <strong>৳{formatPrice(product.price)}</strong>
            <span>{product.stock} items available</span>
          </div>
          <p className="product-details__description">
            {product.description ??
              'Product information and everyday healthcare support. Follow the package instructions and consult a healthcare professional when necessary.'}
          </p>

          <div className="purchase-row">
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((value) =>
                    product.stock > 0
                      ? Math.min(product.stock, value + 1)
                      : value + 1,
                  )
                }
              >
                +
              </button>
            </div>
            <button
              className="button button--green"
              type="button"
              onClick={addToCart}
            >
              {added ? 'Added ✓' : 'Add to cart'}
            </button>
          </div>

          <div className="product-benefits">
            <div>
              <span>✓</span>
              Secure checkout
            </div>
            <div>
              <span>✓</span>
              Verified pharmacy stock
            </div>
            <div>
              <span>✓</span>
              Easy cart management
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="section section--soft">
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>You may also like</h2>
                <p>More everyday healthcare essentials.</p>
              </div>
            </div>
            <div className="product-grid">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
