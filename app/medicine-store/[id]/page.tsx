'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback } from 'react';

import { EmptyState, LoadError, SkeletonList } from '@/components/load-state';
import { ProductCard } from '@/components/product-card';
import { getPharmacies, getProducts } from '@/lib/api';
import { formatRating } from '@/lib/format';
import { useApiData } from '@/lib/use-api-data';

const loadProducts = () =>
  getProducts({ limit: 6 }).then((response) => response.products);

export default function PharmacyDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  // The API has no GET /stores/:id, so the store is looked up in the list.
  const loadPharmacy = useCallback(
    () =>
      getPharmacies().then(
        (list) => list.find((item) => item._id === id) ?? null,
      ),
    [id],
  );
  const store = useApiData(loadPharmacy);
  const products = useApiData(loadProducts);
  const pharmacy = store.data;

  if (!pharmacy) {
    return (
      <main>
        <section className="section">
          <div className="container">
            {store.loading ? (
              <div className="empty-state" role="status">
                <p>Loading store…</p>
              </div>
            ) : store.error ? (
              <LoadError
                title="Could not load this store"
                message={store.error}
                onRetry={store.retry}
              />
            ) : (
              <EmptyState
                title="Store not found"
                message="The store may have been removed or the link is wrong."
              >
                <Link className="text-link" href="/medicine-store">
                  Back to stores
                </Link>
              </EmptyState>
            )}
          </div>
        </section>
      </main>
    );
  }

  const rating = formatRating(pharmacy.rating);
  const location = [pharmacy.address, pharmacy.city].filter(Boolean).join(', ');

  return (
    <main>
      <section className="page-hero page-hero--store-detail">
        <div className="container store-profile">
          <div className="store-profile__symbol" aria-hidden="true">
            <span />
            <span />
          </div>
          <div>
            <span className="eyebrow">Verified medicine store</span>
            <h1>{pharmacy.name}</h1>
            {location && <p>{location}</p>}
            <div className="store-profile__meta">
              {pharmacy.status && (
                <span
                  className={`status-badge ${
                    pharmacy.status === 'OPEN' ? 'is-open' : 'is-closed'
                  }`}
                >
                  {pharmacy.status === 'OPEN' ? 'Open' : 'Closed'}
                </span>
              )}
              {rating && <span>★ {rating}</span>}
              {pharmacy.phone && <span>{pharmacy.phone}</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Available medicine</h2>
              <p>Popular products available through our catalog.</p>
            </div>
            <Link className="text-link" href="/medicine">
              Browse catalog <span>→</span>
            </Link>
          </div>
          {products.error ? (
            <LoadError
              title="Could not load medicine"
              message={products.error}
              onRetry={products.retry}
            />
          ) : products.data?.length === 0 ? (
            <EmptyState title="No medicine available yet" />
          ) : (
            <div className="product-grid">
              {products.loading ? (
                <SkeletonList
                  count={6}
                  className="product-card"
                  label="Loading medicine…"
                />
              ) : (
                products.data?.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
