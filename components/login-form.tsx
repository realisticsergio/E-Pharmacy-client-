'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { getAuthErrorMessage, login } from '@/lib/api';
import {
  emailRules,
  loginPasswordRules,
  type LoginValues,
} from '@/lib/auth-validation';
import { getRedirectTarget, saveSession } from '@/lib/session';
import { useGuestOnly } from '@/lib/use-guest-only';
import { FormField } from './form-field';

export function LoginForm() {
  const router = useRouter();
  useGuestOnly();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ mode: 'onTouched' });

  const onSubmit = async (values: LoginValues) => {
    try {
      saveSession(await login(values));
      router.replace(getRedirectTarget());
    } catch (error) {
      setError('root.server', { message: getAuthErrorMessage(error) });
    }
  };

  return (
    <form className="auth-form" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="auth-form__heading">
        <span className="eyebrow eyebrow--green">Welcome to E-Pharmacy</span>
        <h1>Log in to your account</h1>
        <p>Access your cart and continue shopping.</p>
      </div>

      <label>
        Email
        <FormField
          registration={register('email', emailRules)}
          error={errors.email}
          type="email"
          autoComplete="email"
          placeholder="Email address"
        />
      </label>
      <label>
        Password
        <FormField
          registration={register('password', loginPasswordRules)}
          error={errors.password}
          type="password"
          autoComplete="current-password"
          placeholder="Password"
        />
      </label>

      {errors.root?.server ? (
        <div className="form-error" role="alert">
          {errors.root.server.message}
        </div>
      ) : null}

      <button
        className="button button--green button--wide"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Please wait…' : 'Log in'}
      </button>

      <p className="auth-form__switch">
        <Link href="/register">Don&apos;t have an account?</Link>
      </p>
    </form>
  );
}
