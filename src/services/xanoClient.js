const AUTH_BASE_ENV = import.meta?.env?.VITE_XANO_AUTH_BASE;
const API_BASE_ENV = import.meta?.env?.VITE_XANO_API_BASE;
export const XANO_AUTH_BASE = AUTH_BASE_ENV || 'https://x8ki-letl-twmt.n7.xano.io/api:IuXNZG7-';
export const XANO_API_BASE = API_BASE_ENV || 'https://x8ki-letl-twmt.n7.xano.io/api:J-dcw6eU';

const getToken = () => {
  try {
    const raw = localStorage.getItem('auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || parsed?.authToken || null;
  } catch (_) {
    return null;
  }
};

export async function xanoRequest(path, { method = 'GET', headers = {}, body, kind = 'api' } = {}) {
  const base = kind === 'auth' ? XANO_AUTH_BASE : XANO_API_BASE;
  const url = `${base}${path}`;

  const token = getToken();
  const finalHeaders = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };
  // Solo establecer Content-Type para JSON; con FormData el navegador lo define.
  if (!(body instanceof FormData)) {
    finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json';
  }

  // Evitar caché del navegador agregando timestamp si es GET
  const separator = url.includes('?') ? '&' : '?';
  const finalUrl = method === 'GET' ? `${url}${separator}_t=${Date.now()}` : url;

  const res = await fetch(finalUrl, {
    method,
    headers: finalHeaders,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    cache: 'no-store', // CRÍTICO: Evitar caché del navegador
    pragma: 'no-cache',
    'cache-control': 'no-cache',
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const message = (data && (data.message || data.error)) || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}