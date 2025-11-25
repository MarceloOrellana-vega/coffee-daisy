import { xanoRequest } from './xanoClient';
import { tryRequest, tryRequestWithId } from './apiUtils';

const USERS_PATH = import.meta?.env?.VITE_XANO_USERS_PATH || '/user';
const USERS_ALT_PATHS = (import.meta?.env?.VITE_XANO_USERS_ALT_PATHS || '/users,/usuario,/usuarios').split(',').map(s => s.trim()).filter(Boolean);
const USERS_KIND = (import.meta?.env?.VITE_XANO_USERS_KIND || 'api').toLowerCase();
const USERS_UPDATE_METHOD = (import.meta?.env?.VITE_XANO_USERS_UPDATE_METHOD || 'PATCH').toUpperCase();
const USERS_ME_PATH = import.meta?.env?.VITE_XANO_USERS_ME_PATH || '/auth/me';
const USERS_DELETE_METHOD = (import.meta?.env?.VITE_XANO_USERS_DELETE_METHOD || 'DELETE').toUpperCase();

// Mapeo flexible de nombres de campos según tu base Xano (español/inglés)
const FIELD_EMAIL = import.meta?.env?.VITE_XANO_FIELD_EMAIL;
const FIELD_NAME = import.meta?.env?.VITE_XANO_FIELD_NAME;
const FIELD_ROLE = import.meta?.env?.VITE_XANO_FIELD_ROLE;
const FIELD_STATUS = import.meta?.env?.VITE_XANO_FIELD_STATUS;
const STATUS_BLOCKED_VALUE = import.meta?.env?.VITE_XANO_STATUS_BLOCKED_VALUE || 'blocked';
const STATUS_ACTIVE_VALUE = import.meta?.env?.VITE_XANO_STATUS_ACTIVE_VALUE || 'active';

const keys = {
  email: [FIELD_EMAIL, 'email', 'Email', 'correo_electronico', 'correo_electrónico', 'correoElectronico', 'correo'].filter(Boolean),
  name: [FIELD_NAME, 'name', 'nombre', 'Nombre'].filter(Boolean),
  role: [FIELD_ROLE, 'role', 'rol', 'tipo', 'type'].filter(Boolean),
  status: [FIELD_STATUS, 'status', 'estado'].filter(Boolean),
};

const pickFirst = (obj, candidates) => {
  for (const k of candidates) {
    if (k in obj && obj[k] !== undefined) return obj[k];
  }
  return undefined;
};

const normalizeUser = (u) => {
  const email = String(pickFirst(u, keys.email) || '').trim().toLowerCase();
  const name = pickFirst(u, keys.name) || u?.name || u?.nombre;
  const roleRaw = pickFirst(u, keys.role);
  const strip = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const r = strip(roleRaw);
  let role = 'client';
  if (['admin','administrador','administracion'].includes(r)) role = 'admin';
  const statusVal = pickFirst(u, keys.status);
  const blocked = typeof u?.blocked === 'boolean' ? u.blocked : String(statusVal || '').toLowerCase() === String(STATUS_BLOCKED_VALUE).toLowerCase();
  return { id: u.id, email, name, role, blocked, original: u };
};

const mapBodyToBackend = (body) => {
  const mapped = { ...body };
  
  if ('email' in body && keys.email[0]) {
    const val = body.email;
    if (keys.email[0] !== 'email') delete mapped.email;
    mapped[keys.email[0]] = val;
  }
  
  if ('name' in body && keys.name[0]) {
    const val = body.name;
    if (keys.name[0] !== 'name') delete mapped.name;
    mapped[keys.name[0]] = val;
  }
  
  if ('role' in body && keys.role[0]) {
    const val = body.role;
    if (keys.role[0] !== 'role') delete mapped.role;
    mapped[keys.role[0]] = val;
  }
  
  if ('status' in body && keys.status[0]) {
    const val = body.status;
    if (keys.status[0] !== 'status') delete mapped.status;
    mapped[keys.status[0]] = val;
  }
  
  return mapped;
};

export async function listUsers(params = {}) {
  try {
    // Intentar primero con USERS_KIND
    const data = await tryRequest(USERS_PATH, USERS_ALT_PATHS, 'GET', undefined, params, USERS_KIND);
    const list = Array.isArray(data) ? data : (data?.items || []);
    return list.map(normalizeUser);
  } catch (err) {
    // Fallback a 'auth' kind si falló el anterior y no era 'auth'
    if (USERS_KIND !== 'auth') {
      try {
        const data = await tryRequest(USERS_PATH, USERS_ALT_PATHS, 'GET', undefined, params, 'auth');
        const list = Array.isArray(data) ? data : (data?.items || []);
        return list.map(normalizeUser);
      } catch (_) {}
    }
    throw err;
  }
}

export async function getUserById(id) {
  // Como no existe endpoint GET /user/{id}, usamos listUsers y filtramos
  try {
    const users = await listUsers();
    return users.find(u => u.id === id || String(u.id) === String(id)) || null;
  } catch (err) {
    console.warn('Error fetching user by ID via list:', err);
    return null;
  }
}

export async function updateUser(id, body) {
  const pathsToTry = [USERS_PATH, ...USERS_ALT_PATHS];
  const backendBody = mapBodyToBackend(body);

  console.log('🔍 updateUser DEBUG - Mapped body:', backendBody);

  try {
    return await tryRequestWithId(USERS_PATH, pathsToTry, id, USERS_UPDATE_METHOD, backendBody, USERS_KIND);
  } catch (err) {
    // Fallback final: intentar /auth/me si es el usuario actual
    try {
      console.log('🔍 updateUser DEBUG - Trying fallback /auth/me');
      return await xanoRequest(USERS_ME_PATH, { method: USERS_UPDATE_METHOD, body: backendBody, kind: 'auth' });
    } catch (_) {
      throw err;
    }
  }
}

export async function blockUser(id, blocked = true, extraBody = {}) {
  // Preferimos actualizar usando el campo de estado si existe
  const body = { ...extraBody };
  if (keys.status[0]) {
    body.status = blocked ? STATUS_BLOCKED_VALUE : STATUS_ACTIVE_VALUE;
  } else {
    body.blocked = blocked;
  }
  return updateUser(id, body);
}

export async function deleteUser(id) {
  const pathsToTry = [USERS_PATH, ...USERS_ALT_PATHS];
  return tryRequestWithId(USERS_PATH, pathsToTry, id, USERS_DELETE_METHOD, undefined, USERS_KIND);
}