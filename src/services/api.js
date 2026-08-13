const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Generic fetcher that handles throwing errors for non-2xx responses.
 */
async function fetchApi(endpoint, options = {}) {
  // TODO: Auth - Attach existing token via headers if auth is added later
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorBody = await res.text().catch(() => 'Unknown error');
    throw new Error(`API Error (${res.status}): ${errorBody}`);
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return null;
  }

  return res.json();
}

/**
 * GET /api/shares
 * Retrieves the list of shared items.
 */
export async function getShares() {
  return fetchApi('/shares');
}

/**
 * POST /api/shares
 * Creates a new shared item.
 * @param {Object} shareData 
 */
export async function createShare(shareData) {
  return fetchApi('/shares', {
    method: 'POST',
    body: JSON.stringify(shareData),
  });
}

/**
 * GET /api/pins?type={type}
 * Retrieves map pins of a specific type ('organizations', 'locations', 'envData').
 * @param {string} type 
 */
export async function getPins(type) {
  return fetchApi(`/pins?type=${encodeURIComponent(type)}`);
}
