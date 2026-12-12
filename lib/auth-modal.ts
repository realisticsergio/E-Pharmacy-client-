export type AuthModalMode = 'login' | 'register';

export type AuthModalRequest = {
  mode?: AuthModalMode;
  onSuccess?: () => void;
};

export const AUTH_MODAL_EVENT = 'epharmacy-auth-modal';

export function isLoggedIn() {
  return Boolean(window.localStorage.getItem('epharmacy_access_token'));
}

export function openAuthModal(request: AuthModalRequest = {}) {
  window.dispatchEvent(
    new CustomEvent<AuthModalRequest>(AUTH_MODAL_EVENT, { detail: request }),
  );
}
