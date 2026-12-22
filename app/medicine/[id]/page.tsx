'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useState } from 'react';

import { EmptyState, LoadError } from '@/components/load-state';
import { ProductCard } from '@/components/product-card';
import { ProductImage } from '@/components/product-image';
import { ProductTabs } from '@/components/product-tabs';
import { useAddToCart } from '@/components/use-add-to-cart';
import { ApiError, getProduct, getProducts } from '@/lib/api';
import { getMaxQuantity } from '@/lib/cart';
import { formatPrice, formatRating } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useApiData } from '@/lib/use-api-data';

const RELATED_COUNT = 3;

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();

  // `null` = no such product: 400 is a malformed id, 404 an unknown one.
  const loadProduct = useCallback(
    () =>
      getProduct(id).catch((error: unknown) => {
        if (
          error instanceof ApiError &&
          (error.status === 400 || error.status === 404)
        ) {
          return null;
        }
        throw error;
      }),
    [id],
  );
  const { data: product, error, loading, retry } = useApiData(loadProduct);

  if (!product) {
    return (
      <main className="details-page">
        <div className="container details-page__state">
          {loading ? (
            <div className="empty-state" role="status">
              <p>Loading product…</p>
            </div>
          ) : error ? (
            <LoadError
              title="Could not load this product"
              message={error}
              onRetry={retry}
            />
          ) : (
            <EmptyState
              title="Product not found"
              message="The product may have been removed or the link is wrong."
            >
              <Link className="text-link" href="/medicine">
                Back to catalog
              </Link>
            </EmptyState>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="details-page">
      <div className="container breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/medicine">Medicine</Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </div>

      {/* Keys reset the quantity and the open tab for another product. */}
      <ProductSummary key={`summary-${product._id}`} product={product} />
      <ProductTabs key={`tabs-${product._id}`} product={product} />
      {product.category && (
        <RelatedProducts productId={product._id} category={product.category} />
      )}
    </main>
  );
}

function ProductSummary({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const cart = useAddToCart(product);
  const maxQuantity = getMaxQuantity(product);
  const rating = formatRating(product.rating);
  const supplier = product.supplier || product.brand;

  return (
    <section className="container product-details">
      <div className="product-details__image">
        {product.discount > 0 && (
          <span className="discount-badge">-{product.discount}%</span>
        )}
        <ProductImage
          src={product.photo}
          alt={product.name}
          width={520}
          height={480}
          sizes="(max-width: 900px) 100vw, 520px"
          priority
        />
      </div>
      <div className="product-details__copy">
        {product.category && (
          <span className="category-label">{product.category}</span>
        )}
        <h1>{product.name}</h1>
        {supplier && (
          <p className="product-details__supplier">Supplied by {supplier}</p>
        )}
        {rating && (
          <div className="rating-row">
            <span aria-hidden="true">★</span>
            <strong>{rating}</strong>
          </div>
        )}
        <div className="product-details__price">
          <strong>৳{formatPrice(product.price)}</strong>
          {product.stock !== undefined && product.stock > 0 && (
            <span>
              {product.stock} {product.stock === 1 ? 'item' : 'items'} available
            </span>
          )}
        </div>

        <div className="purchase-row">
          <div className="quantity-control">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              −
            </button>
            <span aria-live="polite">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= maxQuantity}
              onClick={() =>
                setQuantity((value) => Math.min(maxQuantity, value + 1))
              }
            >
              +
            </button>
          </div>
          <button
            className="button button--green"
            type="button"
            disabled={cart.disabled}
            onClick={() => void cart.add(quantity)}
          >
            {cart.label}
          </button>
        </div>
        {cart.message && (
          <p className="cart-message" aria-hidden="true">
            {cart.message}
          </p>
        )}
        <span className="visually-hidden" role="status">
          {cart.status}
        </span>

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
  );
}

/** Optional block: stays hidden while loading, on an error or when empty. */
function RelatedProducts({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const loadRelated = useCallback(
    () =>
      getProducts({ category, limit: RELATED_COUNT + 1 }).then((response) =>
        response.products
          .filter((product) => product._id !== productId)
          .slice(0, RELATED_COUNT),
      ),
    [productId, category],
  );
  const { data: products } = useApiData(loadRelated);

  if (!products?.length) return null;

  return (
    <section className="section section--soft">
      <div className="container">
        <div className="section-heading">
          <div>
            <h2>You may also like</h2>
            <p>More everyday healthcare essentials.</p>
          </div>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
