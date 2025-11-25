import { xanoRequest } from './xanoClient';

const LOGIN_PATH = import.meta?.env?.VITE_XANO_AUTH_LOGIN_PATH || '/auth/login';
const SIGNUP_PATH = import.meta?.env?.VITE_XANO_AUTH_SIGNUP_PATH || '/auth/signup';
const ME_PATH = import.meta?.env?.VITE_XANO_AUTH_ME_PATH || '/auth/me';

// Permitir mapeo de claves en signup por si tu endpoint usa nombres en español
const SIGNUP_EMAIL_KEY = import.meta?.env?.VITE_XANO_SIGNUP_EMAIL_KEY || 'email';
const SIGNUP_PASSWORD_KEY = import.meta?.env?.VITE_XANO_SIGNUP_PASSWORD_KEY || 'password';
const SIGNUP_NAME_KEY = import.meta?.env?.VITE_XANO_SIGNUP_NAME_KEY || 'name';

export async function login(email, password) {
  // Configurable: por defecto /auth/login
  const data = await xanoRequest(LOGIN_PATH, {
    method: 'POST',
    body: { email, password },
    kind: 'auth',
  });
  return data;
}

export async function register(email, password, name) {
  const body = { [SIGNUP_EMAIL_KEY]: email, [SIGNUP_PASSWORD_KEY]: password };
  if (name) body[SIGNUP_NAME_KEY] = name;
  const data = await xanoRequest(SIGNUP_PATH, {
    method: 'POST',
    body,
    kind: 'auth',
  });
  return data;
}

export async function me() {
  const data = await xanoRequest(ME_PATH, { kind: 'auth' });
  return data;
}