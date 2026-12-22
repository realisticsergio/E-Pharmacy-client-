'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  type FormEvent,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from 'react';

import { EmptyState, LoadError, SkeletonList } from '@/components/load-state';
import { Pagination } from '@/components/pagination';
import { ProductCard } from '@/components/product-card';
import { getProductCategories, getProducts } from '@/lib/api';
import { useApiData } from '@/lib/use-api-data';

const PAGE_SIZE = 12;

// The API answers 400 to longer values.
const MAX_SEARCH_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 50;

interface Filters {
  search: string;
  category: string;
}

function cleanText(value: string | null, maxLength: number) {
  return (value ?? '').trim().slice(0, maxLength).trim();
}

/** Anything but a plain positive integer (`abc`, `-1`, `1.5`) is page 1. */
function parsePage(value: string | null) {
  return value && /^\d{1,6}$/.test(value) ? Math.max(1, Number(value)) : 1;
}

function getCatalogUrl({ search, category }: Filters, page = 1) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (page > 1) params.set('page', String(page));

  const query = params.toString();
  return query ? `/medicine?${query}` : '/medicine';
}

interface CatalogFiltersProps extends Filters {
  categories: string[];
  onApply: (filters: Filters) => void;
}

function CatalogFilters({
  search,
  category,
  categories,
  onApply,
}: CatalogFiltersProps) {
  const [draft, setDraft] = useState<Filters>({ search, category });
  // Keeps the category from the URL selectable while the list is loading.
  const options =
    category && !categories.includes(category)
      ? [category, ...categories]
      : categories;

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onApply({
      search: cleanText(draft.search, MAX_SEARCH_LENGTH),
      category: draft.category,
    });
  };

  return (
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
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} />
      </label>

      <label className="medicine-search">
        <input
          type="search"
          aria-label="Search medicine"
          placeholder="Search medicine"
          maxLength={MAX_SEARCH_LENGTH}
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
  );
}

function MedicineCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The URL holds the filters, so reload, Back and shared links keep them.
  const search = cleanText(searchParams.get('search'), MAX_SEARCH_LENGTH);
  const category = cleanText(searchParams.get('category'), MAX_CATEGORY_LENGTH);
  const page = parsePage(searchParams.get('page'));

  const loadProducts = useCallback(
    () => getProducts({ name: search, category, page, limit: PAGE_SIZE }),
    [search, category, page],
  );
  const { data, error, loading, retry } = useApiData(loadProducts);
  const { data: categories } = useApiData(getProductCategories);

  // Keeps the pagination in place while the next page is loading.
  const [totalPages, setTotalPages] = useState(1);
  if (data && data.totalPages !== totalPages) setTotalPages(data.totalPages);

  const lastPage = data?.totalPages;
  const isPastLastPage = lastPage !== undefined && page > lastPage;

  useEffect(() => {
    if (!isPastLastPage) return;
    router.replace(getCatalogUrl({ search, category }, lastPage), {
      scroll: false,
    });
  }, [router, isPastLastPage, lastPage, search, category]);

  const applyFilters = (filters: Filters) =>
    router.push(getCatalogUrl(filters), { scroll: false });

  const changePage = (nextPage: number) => {
    router.push(getCatalogUrl({ search, category }, nextPage), {
      scroll: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasFilters = Boolean(search || category);
  const showSkeleton = loading || isPastLastPage;

  return (
    <main className="medicine-page">
      <div className="medicine-page__inner">
        <h1>Medicine</h1>

        <CatalogFilters
          key={`${search}|${category}`}
          search={search}
          category={category}
          categories={categories ?? []}
          onApply={applyFilters}
        />

        {error ? (
          <LoadError
            title="Could not load medicine"
            message={error}
            onRetry={retry}
          />
        ) : !showSkeleton && data?.products.length === 0 ? (
          <EmptyState
            title={
              hasFilters
                ? 'Nothing was found for your request'
                : 'No medicine available yet'
            }
            message={
              hasFilters
                ? 'Try another product name or category.'
                : 'Products will appear here soon.'
            }
          >
            {hasFilters && (
              <button
                className="button button--green load-state__retry"
                type="button"
                onClick={() => applyFilters({ search: '', category: '' })}
              >
                Clear filters
              </button>
            )}
          </EmptyState>
        ) : (
          <div className="medicine-grid" aria-busy={showSkeleton}>
            {showSkeleton ? (
              <SkeletonList
                count={PAGE_SIZE}
                className="product-card"
                label="Loading medicine…"
              />
            ) : (
              data?.products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))
            )}
          </div>
        )}

        {!error && (
          <Pagination
            page={Math.min(page, totalPages)}
            totalPages={totalPages}
            onChange={changePage}
          />
        )}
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
