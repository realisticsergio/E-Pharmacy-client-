'use client';

import { type KeyboardEvent, useRef, useState } from 'react';

import { formatRating } from '@/lib/format';
import type { Product } from '@/lib/types';

const TABS = [
  { id: 'description', label: 'Description' },
  { id: 'reviews', label: 'Reviews' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function ProductTabs({ product }: { product: Product }) {
  const [active, setActive] = useState<TabId>('description');
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const reviews = product.reviews ?? [];

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;

    event.preventDefault();
    setActive(TABS[target].id);
    buttons.current[target]?.focus();
  };

  return (
    <section className="container product-tabs">
      <div
        className="product-tabs__list"
        role="tablist"
        aria-label="Product information"
      >
        {TABS.map((tab, index) => (
          <button
            aria-controls={`product-panel-${tab.id}`}
            aria-selected={active === tab.id}
            id={`product-tab-${tab.id}`}
            key={tab.id}
            onClick={() => setActive(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            role="tab"
            tabIndex={active === tab.id ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        aria-labelledby="product-tab-description"
        className="product-tabs__panel"
        hidden={active !== 'description'}
        id="product-panel-description"
        role="tabpanel"
        tabIndex={0}
      >
        <p>
          {product.description ??
            'No description has been added for this product yet. Follow the package instructions and consult a healthcare professional when necessary.'}
        </p>
      </div>

      <div
        aria-labelledby="product-tab-reviews"
        className="product-tabs__panel"
        hidden={active !== 'reviews'}
        id="product-panel-reviews"
        role="tabpanel"
        tabIndex={0}
      >
        {reviews.length ? (
          <ul className="product-reviews">
            {reviews.map((review, index) => {
              const rating = formatRating(review.rating);
              return (
                <li key={index}>
                  <strong>{review.name}</strong>
                  {rating && <span>★ {rating}</span>}
                  <p>{review.text}</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
    </section>
  );
}
