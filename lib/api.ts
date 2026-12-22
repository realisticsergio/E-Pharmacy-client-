import { PRODUCT_PLACEHOLDER } from './images';
import { clearSession, getToken } from './session';
import type {
  AuthResponse,
  AuthUser,
  Cart,
  CheckoutValues,
  CustomerReview,
  Order,
  Pharmacy,
  Product,
  ProductReview,
  PromoBanner,
} from './types';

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

// The production API sleeps on Render's free tier and needs up to ~50 s to
// wake up, so a short timeout would abort (and for POSTs possibly duplicate)
// requests the server is about to complete.
const REQUEST_TIMEOUT_MS = 60_000;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) {
    throw new Error(
      'NEXT_PUBLIC_API_URL is not set. Copy .env.example to .env and set the API base URL.',
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  try {
    let response: Response;
    try {
      response = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...init?.headers,
        },
        signal: controller.signal,
      });
    } catch {
      // Network failure, CORS refusal or the timeout above (AbortError).
      throw new ApiError(
        'The server is not responding. Please try again in a moment.',
        0,
      );
    }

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

function isDocument(value: unknown): value is RawDocument {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `reviews` has no fixed shape in the DB (missing, a count, text, objects). */
function toReviews(value: unknown): ProductReview[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item: unknown) => {
      const raw = isDocument(item) ? item : { text: item };
      return {
        name: toText(raw.name, 'Customer'),
        text:
          toText(raw.text) || toText(raw.testimonial) || toText(raw.comment),
        rating: toOptionalNumber(raw.rating),
      };
    })
    .filter((review) => review.text.trim());
}

export function normalizeProduct(raw: RawDocument): Product {
  const supplier = toText(raw.suppliers) || toText(raw.supplier);

  return {
    _id: toText(raw._id),
    name: toText(raw.name, 'Unnamed product'),
    photo: toText(raw.photo) || PRODUCT_PLACEHOLDER,
    supplier,
    brand: toText(raw.brand) || supplier,
    stock: toOptionalNumber(raw.stock),
    price: toNumber(raw.price),
    category: toText(raw.category),
    discount: toNumber(raw.discount),
    rating: toOptionalNumber(raw.rating),
    description: toText(raw.description).trim() || undefined,
    reviews: toReviews(raw.reviews),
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

function normalizePromoBanner(raw: RawDocument, index: number): PromoBanner {
  const title = toText(raw.title, 'Special offer');
  const link = toText(raw.link).trim();

  return {
    _id: toText(raw._id) || `${title}-${index}`,
    title,
    discount: toText(raw.discount),
    buttonText: toText(raw.buttonText) || 'Shop now',
    link: link || '/medicine',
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

/** GET /promo-banners → array of { title, discount, buttonText, link }. */
export async function getPromoBanners() {
  const payload = await request<unknown>('/promo-banners');
  return toArray(payload).map(normalizePromoBanner);
}

/** GET /customer-reviews → array of { name, testimonial }. */
export async function getCustomerReviews() {
  const payload = await request<unknown>('/customer-reviews');
  return toArray(payload).map(normalizeReview);
}

export function login(body: { email: string; password: string }) {
  return request<AuthResponse>('/user/login', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function registerUser(body: {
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

/**
 * Request with `Authorization: Bearer <token>`. This is the global 401
 * handler: the API answers 401 for an expired token, after logout, or when
 * the user logged in elsewhere (one token per user), so the local session is
 * cleared and every subscriber falls back to the logged-out state. Public
 * requests (e.g. a wrong password on /user/login) never touch the session.
 */
export async function authorizedRequest<T>(path: string, init?: RequestInit) {
  const token = getToken();
  if (!token) {
    clearSession();
    throw new ApiError('Please log in to continue.', 401);
  }

  try {
    return await request<T>(path, {
      ...init,
      headers: {
        ...init?.headers,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error) {
    // Only drop the session the request was made with; a newer login made
    // while this request was in flight stays intact.
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      getToken() === token
    ) {
      clearSession();
    }
    throw error;
  }
}

function normalizeCart(raw: RawDocument): Cart {
  return {
    items: toArray(raw.items)
      .filter((item) => isDocument(item.product))
      .map((item) => ({
        product: normalizeProduct(item.product as RawDocument),
        quantity: toNumber(item.quantity),
      }))
      .filter((item) => item.product._id && item.quantity > 0),
    totalAmount: toNumber(raw.totalAmount),
  };
}

/** GET /cart → the current user's cart. */
export async function getCart() {
  return normalizeCart(await authorizedRequest<RawDocument>('/cart'));
}

/** PUT /cart/update sets the absolute quantity (0 removes the item). */
export async function updateCartItem(productId: string, quantity: number) {
  return normalizeCart(
    await authorizedRequest<RawDocument>('/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ productId, quantity }),
    }),
  );
}

/** POST /cart/checkout orders the server cart and empties it. */
export async function checkout(values: CheckoutValues): Promise<Order> {
  const payload = await authorizedRequest<RawDocument>('/cart/checkout', {
    method: 'POST',
    body: JSON.stringify(values),
  });
  return {
    _id: toText(payload._id),
    totalAmount: toNumber(payload.totalAmount),
  };
}

/** GET /user/user-info → { name, email } of the token owner. */
export async function getUserInfo(): Promise<AuthUser> {
  const payload = await authorizedRequest<RawDocument>('/user/user-info');
  return { name: toText(payload.name), email: toText(payload.email) };
}

/** GET /user/logout; the local session is cleared even if it fails. */
export async function logout() {
  try {
    if (getToken()) await authorizedRequest<unknown>('/user/logout');
  } catch {
    // Expired token or unreachable API: logging out locally is enough.
  } finally {
    clearSession();
  }
}

/** User-facing text for a failed public data request (lists, details). */
export function getLoadErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 0) return error.message;
  return 'Something went wrong while loading. Please try again.';
}

/** Joi joins its messages with "; " and quotes field names. */
function formatValidationMessage(message: string) {
  return message
    .split('; ')
    .map((part) => part.replace(/"/g, ''))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('. ');
}

const AUTH_ERROR_MESSAGES: Record<number, string> = {
  401: 'Email or password is wrong.',
  409: 'This email is already registered. Try logging in instead.',
};

/** User-facing text for a failed login/register request. */
export function getAuthErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (AUTH_ERROR_MESSAGES[error.status]) {
      return AUTH_ERROR_MESSAGES[error.status];
    }
    if (error.status === 400) {
      return formatValidationMessage(error.message);
    }
    if (error.status === 0) return error.message;
  }
  return 'Something went wrong. Please try again.';
}

/** User-facing text for an order the server refused. */
export function getCheckoutErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 400) {
    return formatValidationMessage(error.message);
  }
  return 'Could not place the order. Please try again.';
}
