'use client';

import { useMemo, useState } from 'react';

import { EmptyState, LoadError, SkeletonList } from '@/components/load-state';
import { PharmacyCard } from '@/components/pharmacy-card';
import { getPharmacies } from '@/lib/api';
import { useApiData } from '@/lib/use-api-data';

function storeCountLabel(count: number) {
  return `${count} ${count === 1 ? 'store' : 'stores'} available`;
}

export default function MedicineStorePage() {
  const { data: pharmacies, error, loading, retry } = useApiData(getPharmacies);
  const [search, setSearch] = useState('');
  const query = search.toLowerCase().trim();

  // Plain substring match (no RegExp), so any typed character is safe.
  const filtered = useMemo(
    () =>
      (pharmacies ?? []).filter((pharmacy) =>
        `${pharmacy.name} ${pharmacy.city} ${pharmacy.address}`
          .toLowerCase()
          .includes(query),
      ),
    [pharmacies, query],
  );

  return (
    <main>
      <section className="page-hero page-hero--stores">
        <div className="container page-hero__split">
          <div>
            <span className="eyebrow">Trusted local partners</span>
            <h1>Medicine stores</h1>
            <p>
              Find a pharmacy near you, check its status and continue to the
              medicine catalog.
            </p>
          </div>
          <div className="store-hero-symbol" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="store-search">
            <label className="search-field">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              <input
                type="search"
                placeholder="Search by pharmacy, city or address"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            {pharmacies && (
              <p aria-live="polite">{storeCountLabel(filtered.length)}</p>
            )}
          </div>

          {error ? (
            <LoadError
              title="Could not load medicine stores"
              message={error}
              onRetry={retry}
            />
          ) : pharmacies?.length === 0 ? (
            <EmptyState
              title="No stores yet"
              message="Medicine stores will appear here soon."
            />
          ) : pharmacies && filtered.length === 0 ? (
            <EmptyState
              title="No stores found"
              message={`Nothing matches “${search.trim()}”. Try another name, city or address.`}
            >
              <button
                className="button button--green load-state__retry"
                type="button"
                onClick={() => setSearch('')}
              >
                Clear search
              </button>
            </EmptyState>
          ) : (
            <div className="pharmacy-grid pharmacy-grid--catalog">
              {loading ? (
                <SkeletonList
                  count={6}
                  className="pharmacy-card"
                  label="Loading medicine stores…"
                />
              ) : (
                filtered.map((pharmacy) => (
                  <PharmacyCard
                    key={pharmacy._id}
                    pharmacy={pharmacy}
                    showVisitButton
                  />
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
