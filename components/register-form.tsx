'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

import { register, saveSession } from '@/lib/api';

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const form = new FormData(event.currentTarget);

    try {
      const session = await register({
        name: String(form.get('name')),
        email: String(form.get('email')),
        phone: String(form.get('phone')),
        password: String(form.get('password')),
      });
      saveSession(session);
      router.push('/');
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
    <form className="register__form" onSubmit={handleSubmit}>
      <input
        name="name"
        type="text"
        autoComplete="name"
        placeholder="User Name"
        aria-label="User Name"
        minLength={2}
        required
      />
      <input
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Email address"
        aria-label="Email address"
        required
      />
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
      <input
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="Password"
        aria-label="Password"
        minLength={8}
        required
      />

      {error && <div className="register__error">{error}</div>}

      <div className="register__actions">
        <button className="register__submit" disabled={loading}>
          {loading ? 'Please wait…' : 'Register'}
        </button>
        <Link href="/login">Already have an account?</Link>
      </div>
    </form>
  );
}
