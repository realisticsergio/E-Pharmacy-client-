import type { AuthResponse, CustomerReview, Pharmacy, Product } from './types';

// Base URL comes only from the environment (see .env.example); trailing
// slashes are stripped so `${API_URL}/path` never produces `//path`.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(
  /\/+$/,
  '',
);

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) {
    throw new Error(
      'NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env and set the API base URL.',
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
      signal: controller.signal,
    });

    // Error pages (e.g. a proxy 502) may not be JSON at all.
    const payload = (await response.json().catch(() => null)) as
      (T & { message?: string | string[] }) | null;

    if (!response.ok || payload === null) {
      const message = Array.isArray(payload?.message)
        ? payload.message.join(', ')
        : payload?.message;
      throw new ApiError(
        message || `Request failed (${response.status})`,
        response.status,
      );
    }

    return payload;
  } finally {
    window.clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Response adapters: the API returns raw MongoDB documents (price/stock as
// strings, `suppliers`, optional fields missing). Pages only ever see the
// normalized client types below.
// ---------------------------------------------------------------------------

type RawDocument = Record<string, unknown>;

function toText(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function toNumber(value: unknown, fallback = 0) {
  const number = Number(value);
  return value !== null && value !== '' && Number.isFinite(number)
    ? number
    : fallback;
}

function toOptionalNumber(value: unknown) {
  const number = toNumber(value, Number.NaN);
  return Number.isNaN(number) ? undefined : number;
}

function toArray(payload: unknown): RawDocument[] {
  return Array.isArray(payload) ? (payload as RawDocument[]) : [];
}

export function normalizeProduct(raw: RawDocument): Product {
  const supplier = toText(raw.suppliers) || toText(raw.supplier);

  return {
    _id: toText(raw._id),
    name: toText(raw.name, 'Unnamed product'),
    photo: toText(raw.photo) || '/images/logo-mask.png',
    supplier,
    brand: toText(raw.brand) || supplier,
    stock: toNumber(raw.stock),
    price: toNumber(raw.price),
    category: toText(raw.category),
    discount: toNumber(raw.discount),
    rating: toOptionalNumber(raw.rating),
    description: toText(raw.description) || undefined,
  };
}

export function normalizePharmacy(raw: RawDocument): Pharmacy {
  const status = toText(raw.status).toUpperCase();

  return {
    _id: toText(raw._id),
    name: toText(raw.name, 'Pharmacy'),
    address: toText(raw.address),
    city: toText(raw.city),
    phone: toText(raw.phone),
    rating: toOptionalNumber(raw.rating),
    status: status === 'OPEN' || status === 'CLOSE' ? status : undefined,
  };
}

function normalizeReview(raw: RawDocument): CustomerReview {
  return {
    _id: toText(raw._id) || toText(raw.name),
    name: toText(raw.name, 'Customer'),
    testimonial: toText(raw.testimonial),
    photo: toText(raw.photo) || undefined,
  };
}

export interface ProductQuery {
  name?: string;
  category?: string;
  page?: number;
  limit?: number;
}

/** GET /products → { products, page, limit, total, totalPages } */
export async function getProducts(query: ProductQuery = {}) {
  const params = new URLSearchParams();
  // The API filters by `name` (Joi strips unknown keys such as `search`).
  if (query.name?.trim()) params.set('name', query.name.trim());
  if (query.category) params.set('category', query.category);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  const qs = params.toString();
  const payload = await request<RawDocument>(`/products${qs ? `?${qs}` : ''}`);

  return {
    products: toArray(payload.products).map(normalizeProduct),
    page: toNumber(payload.page, 1),
    limit: toNumber(payload.limit, query.limit ?? 12),
    total: toNumber(payload.total),
    totalPages: Math.max(1, toNumber(payload.totalPages, 1)),
  };
}

/**
 * The API has no categories endpoint, so categories are collected from the
 * catalog itself (100 is the API's maximum page size).
 */
export async function getProductCategories() {
  const first = await getProducts({ limit: 100, page: 1 });
  const rest = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, index) =>
      getProducts({ limit: 100, page: index + 2 }),
    ),
  );
  const categories = [first, ...rest]
    .flatMap((response) => response.products)
    .map((product) => product.category)
    .filter(Boolean);

  return [...new Set(categories)].sort((a, b) => a.localeCompare(b));
}

/** GET /products/:id → the product document itself. */
export async function getProduct(id: string) {
  const payload = await request<RawDocument>(
    `/products/${encodeURIComponent(id)}`,
  );
  return normalizeProduct(payload);
}

/** GET /stores → array sorted by name. */
export async function getPharmacies() {
  const payload = await request<unknown>('/stores');
  return toArray(payload).map(normalizePharmacy);
}

/** GET /stores/nearest → 6 random stores. */
export async function getNearestPharmacies() {
  const payload = await request<unknown>('/stores/nearest');
  return toArray(payload).map(normalizePharmacy);
}

/** GET /customer-reviews → array of { name, testimonial }. */
export async function getCustomerReviews() {
  const payload = await request<unknown>('/customer-reviews');
  return toArray(payload).map(normalizeReview);
}

export function login(email: string, password: string) {
  return request<AuthResponse>('/user/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(body: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  return request<AuthResponse>('/user/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function authorizedRequest<T>(path: string, init?: RequestInit) {
  const accessToken = window.localStorage.getItem('epharmacy_access_token');

  return request<T>(path, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${accessToken ?? ''}`,
    },
  });
}

export function saveSession(session: AuthResponse) {
  window.localStorage.setItem('epharmacy_access_token', session.accessToken);
  window.localStorage.setItem('epharmacy_refresh_token', session.refreshToken);
  window.localStorage.setItem('epharmacy_user', JSON.stringify(session.user));
  window.dispatchEvent(new Event('epharmacy-auth-change'));
}

export function clearSession() {
  window.localStorage.removeItem('epharmacy_access_token');
  window.localStorage.removeItem('epharmacy_refresh_token');
  window.localStorage.removeItem('epharmacy_user');
  window.dispatchEvent(new Event('epharmacy-auth-change'));
}

export async function logout() {
  try {
    await authorizedRequest<unknown>('/user/logout');
  } catch {
    // The local session is cleared even when the API is unreachable.
  }
  clearSession();
}
