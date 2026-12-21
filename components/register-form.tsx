'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { getAuthErrorMessage, registerUser } from '@/lib/api';
import {
  emailRules,
  nameRules,
  newPasswordRules,
  phoneRules,
  type RegisterValues,
} from '@/lib/auth-validation';
import { getRedirectTarget, saveSession } from '@/lib/session';
import { useGuestOnly } from '@/lib/use-guest-only';
import { FormField } from './form-field';

export function RegisterForm() {
  const router = useRouter();
  useGuestOnly();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ mode: 'onTouched' });

  const onSubmit = async (values: RegisterValues) => {
    try {
      saveSession(await registerUser(values));
      router.replace(getRedirectTarget());
    } catch (error) {
      setError('root.server', { message: getAuthErrorMessage(error) });
    }
  };

  return (
    <form
      className="register__form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormField
        registration={register('name', nameRules)}
        error={errors.name}
        type="text"
        autoComplete="name"
        placeholder="User Name"
        aria-label="User Name"
      />
      <FormField
        registration={register('email', emailRules)}
        error={errors.email}
        type="email"
        autoComplete="email"
        placeholder="Email address"
        aria-label="Email address"
      />
      <FormField
        registration={register('phone', phoneRules)}
        error={errors.phone}
        type="tel"
        autoComplete="tel"
        placeholder="Phone number"
        aria-label="Phone number"
      />
      <FormField
        registration={register('password', newPasswordRules)}
        error={errors.password}
        type="password"
        autoComplete="new-password"
        placeholder="Password"
        aria-label="Password"
      />

      {errors.root?.server ? (
        <div className="register__error" role="alert">
          {errors.root.server.message}
        </div>
      ) : null}

      <div className="register__actions">
        <button className="register__submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : 'Register'}
        </button>
        <Link href="/login">Already have an account?</Link>
      </div>
    </form>
  );
}
