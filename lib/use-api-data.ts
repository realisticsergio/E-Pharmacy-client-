'use client';

import { useCallback, useEffect, useState } from 'react';

import { getLoadErrorMessage } from './api';

interface Result<T> {
  attempt: number;
  load: () => Promise<T>;
  data?: T;
  error?: string;
}

/**
 * Loads public API data on mount with explicit loading/error states and a
 * `retry` callback. `load` must be stable (a module-level function or a
 * `useCallback`), otherwise the request repeats on every render.
 *
 * A result belongs to the request (loader + attempt) that produced it, so
 * "loading" is derived (the current request has no result yet) instead of
 * being set synchronously inside the effect; a new loader (e.g. another
 * route id) never shows the previous one's data.
 */
export function useApiData<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let cancelled = false;

    load()
      .then((data) => {
        if (!cancelled) setResult({ attempt, load, data });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({ attempt, load, error: getLoadErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const loading =
    result === null || result.attempt !== attempt || result.load !== load;

  return {
    data: loading ? undefined : result.data,
    error: loading ? undefined : result.error,
    loading,
    retry,
  };
}
