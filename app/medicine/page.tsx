'use client';

import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';

import { Pagination } from '@/components/pagination';
import { ProductCard } from '@/components/product-card';
import { getProductCategories, getProducts } from '@/lib/api';
import { demoProducts } from '@/lib/demo-data';
import type { Product } from '@/lib/types';

const PAGE_SIZE = 12;

interface Filters {
  search: string;
  category: string;
}

const demoCategories = [
  ...new Set(demoProducts.map((product) => product.category)),
].sort();

/** Same filtering and paging the API does, used while the API is offline. */
function filterDemoProducts(filters: Filters, discount: string | null) {
  const search = filters.search.toLowerCase().trim();
  return demoProducts.filter(
    (product) =>
      product.name.toLowerCase().includes(search) &&
      (!filters.category || product.category === filters.category) &&
      (!discount || product.discount === Number(discount)),
  );
}

function MedicineCatalog() {
  const searchParams = useSearchParams();
  const discount = searchParams.get('discount');

  const [categories, setCategories] = useState<string[]>(demoCategories);
  const [draft, setDraft] = useState<Filters>({ search: '', category: '' });
  const [filters, setFilters] = useState<Filters>({ search: '', category: '' });
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProductCategories()
      .then((response) => {
        if (response.data.length) setCategories(response.data);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (filters.search.trim()) params.set('search', filters.search.trim());
    if (filters.category) params.set('category', filters.category);
    if (discount) params.set('discount', discount);

    getProducts(`?${params.toString()}`)
      .then((response) => {
        if (cancelled) return;
        setProducts(response.data);
        setTotalPages(response.meta?.totalPages ?? 1);
      })
      .catch(() => {
        if (cancelled) return;
        const matches = filterDemoProducts(filters, discount);
        const offset = (page - 1) * PAGE_SIZE;
        setProducts(matches.slice(offset, offset + PAGE_SIZE));
        setTotalPages(Math.max(1, Math.ceil(matches.length / PAGE_SIZE)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [discount, filters, page]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    setFilters(draft);
  };

  const changePage = (nextPage: number) => {
    setLoading(true);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="medicine-page">
      <div className="medicine-page__inner">
        <h1>Medicine</h1>

        <form className="medicine-filters" onSubmit={applyFilters}>
          <label className="medicine-select">
            <select
              aria-label="Product category"
              className={draft.category ? 'has-value' : ''}
              value={draft.category}
              onChange={(event) =>
                setDraft({ ...draft, category: event.target.value })
              }
            >
              <option value="">Product category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <Image
              src="/icons/chevron-down.svg"
              alt=""
              width={16}
              height={16}
            />
          </label>

          <label className="medicine-search">
            <input
              type="search"
              placeholder="Search medicine"
              value={draft.search}
              onChange={(event) =>
                setDraft({ ...draft, search: event.target.value })
              }
            />
            <Image src="/icons/search.svg" alt="" width={16} height={16} />
          </label>

          <button className="medicine-filter-button" type="submit">
            <Image src="/icons/filter.svg" alt="" width={14} height={14} />
            Filter
          </button>
        </form>

        {products.length ? (
          <div
            className={`medicine-grid ${loading ? 'is-loading' : ''}`}
            aria-busy={loading}
          >
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : loading ? (
          <p className="medicine-status">Loading…</p>
        ) : (
          <div className="empty-state">
            <span>⌕</span>
            <h2>Nothing was found for your request</h2>
            <p>Try another product name or category.</p>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={changePage} />
      </div>
    </main>
  );
}

export default function MedicinePage() {
  return (
    <Suspense fallback={<main className="page-loading">Loading catalog…</main>}>
      <MedicineCatalog />
    </Suspense>
  );
}
