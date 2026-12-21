'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ProductCard } from '@/components/product-card';
import { getPharmacies, getProducts } from '@/lib/api';
import { demoPharmacies, demoProducts } from '@/lib/demo-data';
import { formatRating } from '@/lib/format';
import type { Pharmacy, Product } from '@/lib/types';

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

export default function PharmacyDetailsPage() {
  const params = useParams<{ id: string }>();
  const demoPharmacy = demoPharmacies.find((item) => item._id === params.id);
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(
    demoPharmacy ?? null,
  );
  const [state, setState] = useState<LoadState>(
    demoPharmacy ? 'ready' : 'loading',
  );
  const [products, setProducts] = useState<Product[]>(
    demoPharmacy ? demoProducts.slice(0, 6) : [],
  );

  useEffect(() => {
    if (demoPharmacy) return;
    let cancelled = false;

    // The API has no GET /stores/:id, so the store is looked up in the list.
    getPharmacies()
      .then((list) => {
        if (cancelled) return;
        const match = list.find((item) => item._id === params.id);
        setPharmacy(match ?? null);
        setState(match ? 'ready' : 'not-found');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });

    getProducts({ limit: 6 })
      .then((response) => {
        if (!cancelled) setProducts(response.products);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [params.id, demoPharmacy]);

  if (!pharmacy) {
    return (
      <main>
        <section className="section">
          <div className="container empty-state">
            {state === 'loading' ? (
              <p>Loading store…</p>
            ) : (
              <>
                <h2>
                  {state === 'not-found'
                    ? 'Store not found'
                    : 'Could not load this store'}
                </h2>
                <p>
                  {state === 'not-found'
                    ? 'The store may have been removed or the link is wrong.'
                    : 'Please check your connection and try again.'}
                </p>
                <Link className="text-link" href="/medicine-store">
                  Back to stores
                </Link>
              </>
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
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
