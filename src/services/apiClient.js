/**
 * API Client
 * Centralized HTTP request client with Bearer authorization and error handling.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Standard HTTP request wrapper
 * @param {string} endpoint - API path (e.g. '/auth/login')
 * @param {RequestInit} options - fetch options
 */
export async function request(endpoint, options = {}) {
  const token = localStorage.getItem('gh-token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${API_BASE_URL}${cleanEndpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const message = data?.message || data?.error || `Request failed with status ${res.status}`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      const offlineErr = new Error(
        `Backend server unreachable at ${API_BASE_URL}. Ensure your backend is running.`
      );
      offlineErr.isOffline = true;
      offlineErr.status = 0;
      throw offlineErr;
    }
    throw err;
  }
}

export default request;

