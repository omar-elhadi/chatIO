/**
 * API Client Configuration and Utilities
 * Handles:
 * - Base URL configuration from environment
 * - Authorization header injection
 * - Token management (refresh on 401)
 * - Error response mapping to user-friendly messages
 */

interface ApiErrorResponse {
  code?: string;
  message: string;
  data?: any;
}

interface ApiSuccessResponse<T> {
  code: string;
  message: string;
  data: T;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Get base URL from environment or use default
const getBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    return import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  }
  return process.env.VITE_API_URL || 'http://localhost:3000/api';
};

// Map API error responses to user-friendly messages
const mapErrorToMessage = (statusCode: number, errorMessage: string): string => {
  const errorMap: Record<number, string> = {
    400: 'Invalid request. Please check your input.',
    401: 'Your session has expired. Please log in again.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource was not found.',
    409: 'This resource already exists.',
    422: 'Invalid data provided. Please check your input.',
    429: 'Too many requests. Please try again later.',
    500: 'Server error. Please try again later.',
    503: 'Service temporarily unavailable. Please try again later.',
  };

  return errorMap[statusCode] || errorMessage || 'An unexpected error occurred.';
};

// Token refresh function
const refreshToken = async (): Promise<string> => {
  const refreshTokenValue = localStorage.getItem('refresh_token');
  if (!refreshTokenValue) {
    throw new ApiError(401, 'No refresh token available');
  }

  const response = await fetch(`${getBaseUrl()}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refreshTokenValue }),
  });

  if (!response.ok) {
    // Clear tokens on refresh failure
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    window.dispatchEvent(new Event('auth:logout'));
    throw new ApiError(response.status, 'Token refresh failed');
  }

  const data = await response.json() as ApiSuccessResponse<{ token: string; refreshToken: string }>;
  const { token, refreshToken: newRefreshToken } = data.data;

  localStorage.setItem('token', token);
  localStorage.setItem('refresh_token', newRefreshToken);

  return token;
};

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
  retry?: boolean;
}

/**
 * Central API fetch wrapper with interceptors
 * - Automatically injects Authorization header
 * - Handles 401 responses with token refresh
 * - Maps errors to user-friendly messages
 */
export const apiClient = async <T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> => {
  const { skipAuth = false, retry = true, ...fetchOptions } = options;
  const baseUrl = getBaseUrl();
  const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`;

  // Setup headers
  const headers = new Headers(fetchOptions.headers);
  headers.set('Content-Type', 'application/json');

  // Inject auth token if not skipped
  if (!skipAuth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    // Handle 401 with token refresh
    if (response.status === 401 && retry && !skipAuth) {
      try {
        const newToken = await refreshToken();
        headers.set('Authorization', `Bearer ${newToken}`);

        // Retry the request with new token
        const retryResponse = await fetch(url, {
          ...fetchOptions,
          headers,
        });

        if (!retryResponse.ok) {
          const errorData = await retryResponse.json() as ApiErrorResponse;
          throw new ApiError(
            retryResponse.status,
            mapErrorToMessage(
              retryResponse.status,
              errorData.message
            ),
            errorData.code
          );
        }

        const json = await retryResponse.json() as ApiSuccessResponse<T>;
        return json.data;
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        window.dispatchEvent(new Event('auth:logout'));
        throw refreshError;
      }
    }

    if (!response.ok) {
      const errorData = await response.json() as ApiErrorResponse;
      throw new ApiError(
        response.status,
        mapErrorToMessage(
          response.status,
          errorData.message
        ),
        errorData.code
      );
    }

    const json = await response.json() as ApiSuccessResponse<T>;
    return json.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network error or JSON parse error
    const message = error instanceof Error ? error.message : 'Network error occurred';
    throw new ApiError(0, message);
  }
};

// Convenience methods for common HTTP verbs
export const api = {
  get: <T = any>(endpoint: string, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),

  put: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined }),

  delete: <T = any>(endpoint: string, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'DELETE' }),

  patch: <T = any>(endpoint: string, body?: any, options?: FetchOptions) =>
    apiClient<T>(endpoint, { ...options, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
};
