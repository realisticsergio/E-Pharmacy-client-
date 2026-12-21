'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { getRedirectTarget, isLoggedIn } from './session';

/** Sends an already authenticated user away from /login and /register. */
export function useGuestOnly() {
  const router = useRouter();

  useEffect(() => {
    if (isLoggedIn()) router.replace(getRedirectTarget());
  }, [router]);
}
