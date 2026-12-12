'use client';

import Image from 'next/image';
import { FormEvent, useEffect, useRef, useState } from 'react';

import { login, register, saveSession } from '@/lib/api';
import {
  AUTH_MODAL_EVENT,
  type AuthModalMode,
  type AuthModalRequest,
} from '@/lib/auth-modal';

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthModalMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const onSuccess = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<AuthModalRequest>).detail ?? {};
      onSuccess.current = detail.onSuccess;
      setMode(detail.mode ?? 'login');
      setError('');
      setOpen(true);
    };

    window.addEventListener(AUTH_MODAL_EVENT, handleOpen);
    return () => window.removeEventListener(AUTH_MODAL_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) {
    return null;
  }

  const isLogin = mode === 'login';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const form = new FormData(event.currentTarget);

    try {
      const session = isLogin
        ? await login(String(form.get('email')), String(form.get('password')))
        : await register({
            name: String(form.get('name')),
            email: String(form.get('email')),
            phone: String(form.get('phone')),
            password: String(form.get('password')),
          });
      saveSession(session);
      setOpen(false);
      onSuccess.current?.();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to complete the request',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <button
        className="auth-modal__overlay"
        type="button"
        aria-label="Close"
        onClick={() => setOpen(false)}
      />
      <div className="auth-modal__box">
        <button
          className="auth-modal__close"
          type="button"
          aria-label="Close"
          onClick={() => setOpen(false)}
        >
          <Image src="/icons/modal-close.svg" alt="" width={24} height={24} />
        </button>

        <form key={mode} onSubmit={handleSubmit}>
          <h2 id="auth-modal-title">
            {isLogin ? 'Log in to your account' : 'Sign Up'}
          </h2>
          <p className="auth-modal__lead">
            {isLogin
              ? 'Please login to your account before continuing.'
              : 'Before proceeding, please register on our site.'}
          </p>

          <div className="auth-modal__fields">
            {!isLogin && (
              <input
                name="name"
                type="text"
                autoComplete="name"
                placeholder="User Name"
                aria-label="User Name"
                minLength={2}
                required
              />
            )}
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              aria-label="Email address"
              required
            />
            {!isLogin && (
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="Phone number"
                aria-label="Phone number"
                pattern="\+?[1-9][0-9]{9,14}"
                title="Phone number, for example +380501234567"
                required
              />
            )}
            <input
              name="password"
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              placeholder="Password"
              aria-label="Password"
              minLength={8}
              required
            />
          </div>

          {error && <div className="auth-modal__error">{error}</div>}

          <button className="auth-modal__submit" disabled={loading}>
            {loading ? 'Please wait…' : isLogin ? 'Log in' : 'Sign Up'}
          </button>
          <button
            className="auth-modal__switch"
            type="button"
            onClick={() => {
              setError('');
              setMode(isLogin ? 'register' : 'login');
            }}
          >
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
          </button>
        </form>
      </div>
    </div>
  );
}
