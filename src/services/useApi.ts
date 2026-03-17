/**
 * useApi - Custom hook for API calls with loading/error state
 * Provides a clean interface for making API calls with automatic state management
 */

import { useState, useCallback } from 'react';
import { apiClient, ApiError } from './apiClient';

interface UseApiOptions {
  skipAuth?: boolean;
  retry?: boolean;
}

interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  errorCode?: string;
  execute: <R = any>(
    endpoint: string,
    method?: string,
    body?: any,
    options?: UseApiOptions
  ) => Promise<R | null>;
}

/**
 * useApi hook for making API calls
 * Manage loading and error states automatically
 *
 * @example
 * const { data, loading, error, execute } = useApi();
 *
 * // Make a GET request
 * const fetchUsers = async () => {
 *   const users = await execute('/users');
 * };
 *
 * // Make a POST request
 * const createUser = async () => {
 *   const user = await execute('/users', 'POST', { name: 'John' });
 * };
 */
export const useApi = <T = any>(): UseApiReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>();

  const execute = useCallback(
    async <R = any>(
      endpoint: string,
      method: string = 'GET',
      body?: any,
      options: UseApiOptions = {}
    ): Promise<R | null> => {
      setLoading(true);
      setError(null);
      setErrorCode(undefined);

      try {
        const fetchOptions: RequestInit & { skipAuth?: boolean; retry?: boolean } = {
          method,
          skipAuth: options.skipAuth,
          retry: options.retry ?? true,
        };

        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
          fetchOptions.body = JSON.stringify(body);
        }

        const result = await apiClient<R>(endpoint, fetchOptions);
        setData(result as any);
        return result;
      } catch (err) {
        let errorMessage = 'An unexpected error occurred';
        let code: string | undefined;

        if (err instanceof ApiError) {
          errorMessage = err.message;
          code = err.code;
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        setErrorCode(code);
        console.error(`API Error [${method} ${endpoint}]:`, errorMessage);

        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    data,
    loading,
    error,
    errorCode,
    execute,
  };
};
