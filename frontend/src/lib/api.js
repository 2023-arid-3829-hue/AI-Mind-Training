export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const API_ROOT = API_BASE_URL.endsWith('/api')
  ? API_BASE_URL
  : `${API_BASE_URL}/api`;

// The catalog is served by the backend. An empty base URL uses the same host as Vite.
export async function fetchGames(signal) {
  const response = await fetch(`${API_ROOT}/games`, { signal });
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    // The Vite proxy may return plain text when the backend cannot be reached.
  }

  const responseFailed = !response.ok;
  const payloadFailed = !payload || !payload.success || !Array.isArray(payload.data);

  if (responseFailed || payloadFailed) {
    const errorMessage = payload?.message ||
      `Backend request failed with HTTP ${response.status}. Check the backend terminal and database connection.`;
    throw new Error(errorMessage);
  }

  return payload.data;
}
