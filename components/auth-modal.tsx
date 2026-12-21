'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { getAuthErrorMessage, login, registerUser } from '@/lib/api';
import {
  AUTH_MODAL_EVENT,
  type AuthModalMode,
  type AuthModalRequest,
} from '@/lib/auth-modal';
import {
  emailRules,
  loginPasswordRules,
  nameRules,
  newPasswordRules,
  phoneRules,
  type RegisterValues,
} from '@/lib/auth-validation';
import { saveSession } from '@/lib/session';
import { FormField } from './form-field';

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthModalMode>('login');
  const onSuccess = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<AuthModalRequest>).detail ?? {};
      onSuccess.current = detail.onSuccess;
      setMode(detail.mode ?? 'login');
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

        <AuthModalForm
          key={mode}
          mode={mode}
          onSwitch={() => setMode(mode === 'login' ? 'register' : 'login')}
          onSuccess={() => {
            setOpen(false);
            onSuccess.current?.();
          }}
        />
      </div>
    </div>
  );
}

function AuthModalForm({
  mode,
  onSwitch,
  onSuccess,
}: {
  mode: AuthModalMode;
  onSwitch: () => void;
  onSuccess: () => void;
}) {
  const isLogin = mode === 'login';
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ mode: 'onTouched' });

  const onSubmit = async ({ name, email, phone, password }: RegisterValues) => {
    try {
      saveSession(
        isLogin
          ? await login({ email, password })
          : await registerUser({ name, email, phone, password }),
      );
      onSuccess();
    } catch (error) {
      setError('root.server', { message: getAuthErrorMessage(error) });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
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
          <FormField
            id="modal-name"
            registration={register('name', nameRules)}
            error={errors.name}
            type="text"
            autoComplete="name"
            placeholder="User Name"
            aria-label="User Name"
          />
        )}
        <FormField
          id="modal-email"
          registration={register('email', emailRules)}
          error={errors.email}
          type="email"
          autoComplete="email"
          placeholder="Email address"
          aria-label="Email address"
        />
        {!isLogin && (
          <FormField
            id="modal-phone"
            registration={register('phone', phoneRules)}
            error={errors.phone}
            type="tel"
            autoComplete="tel"
            placeholder="Phone number"
            aria-label="Phone number"
          />
        )}
        <FormField
          id="modal-password"
          registration={register(
            'password',
            isLogin ? loginPasswordRules : newPasswordRules,
          )}
          error={errors.password}
          type="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          placeholder="Password"
          aria-label="Password"
        />
      </div>

      {errors.root?.server ? (
        <div className="auth-modal__error" role="alert">
          {errors.root.server.message}
        </div>
      ) : null}

      <button className="auth-modal__submit" disabled={isSubmitting}>
        {isSubmitting ? 'Please wait…' : isLogin ? 'Log in' : 'Sign Up'}
      </button>
      <button className="auth-modal__switch" type="button" onClick={onSwitch}>
        {isLogin ? "Don't have an account?" : 'Already have an account?'}
      </button>
    </form>
  );
}
