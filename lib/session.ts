import { clearStoredCart } from './cart-storage';
import type { AuthResponse, AuthUser } from './types';

// The JWT and the cached public user live in localStorage; every change is
// announced with AUTH_CHANGE_EVENT so the header and pages re-read it.
const TOKEN_KEY = 'epharmacy_token';
const USER_KEY = 'epharmacy_user';
// Keys written by earlier builds (which stored the string "undefined").
const LEGACY_KEYS = ['epharmacy_access_token', 'epharmacy_refresh_token'];

export const AUTH_CHANGE_EVENT = 'epharmacy-auth-change';

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getToken() {
  if (!isBrowser()) return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  return token && token !== 'undefined' && token !== 'null' ? token : null;
}

export function isLoggedIn() {
  return getToken() !== null;
}

export function getStoredUser(): AuthUser | null {
  if (!isBrowser() || !getToken()) return null;
  try {
    const user = JSON.parse(
      window.localStorage.getItem(USER_KEY) ?? 'null',
    ) as Partial<AuthUser> | null;
    return user && typeof user.name === 'string'
      ? { name: user.name, email: String(user.email ?? ''), phone: user.phone }
      : null;
  } catch {
    return null;
  }
}

function notify() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function saveSession({ token, user }: AuthResponse) {
  if (typeof token !== 'string' || !token) {
    throw new Error('The server did not return a session token.');
  }
  LEGACY_KEYS.forEach((key) => window.localStorage.removeItem(key));
  // Another user may have been logged in; the new cart is loaded separately.
  clearStoredCart();
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

/** Keeps the token, refreshes the cached profile (GET /user/user-info). */
export function updateStoredUser(user: AuthUser) {
  const current = getStoredUser();
  window.localStorage.setItem(
    USER_KEY,
    JSON.stringify({ ...current, ...user }),
  );
  notify();
}

export function clearSession() {
  if (!isBrowser()) return;
  const hadSession =
    window.localStorage.getItem(TOKEN_KEY) !== null ||
    window.localStorage.getItem(USER_KEY) !== null;
  [TOKEN_KEY, USER_KEY, ...LEGACY_KEYS].forEach((key) =>
    window.localStorage.removeItem(key),
  );
  clearStoredCart();
  if (hadSession) notify();
}

export function subscribeToSession(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === TOKEN_KEY || event.key === USER_KEY)
      callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

/**
 * Where to go after logging in: a same-origin `?next=/path` (never an
 * external URL, including tricks like `/\\evil.com`), otherwise `fallback`.
 */
export function getRedirectTarget(fallback = '/') {
  if (!isBrowser()) return fallback;
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next || !next.startsWith('/')) return fallback;
  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback;
  } catch {
    return fallback;
  }
}
