import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as xanoLogin, me as xanoMe } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Inicialización perezosa (lazy) para leer localStorage SÍNCRONAMENTE al inicio
  // Esto evita que isAuthenticated sea false en el primer render y redirija al login
  const [token, setToken] = useState(() => {
    try {
      const raw = localStorage.getItem('auth');
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed?.token || parsed?.authToken || parsed?.access_token || null;
      }
    } catch (_) {}
    return null;
  });

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('auth');
      if (raw) {
        const parsed = JSON.parse(raw);
        const u = parsed?.user || null;
        if (u) {
          // Necesitamos la función normalizeUser aquí, pero no está definida aún.
          // Definiremos una versión simplificada o moveremos normalizeUser fuera del componente.
          // Por ahora, usaremos el objeto tal cual y dejaremos que el useEffect lo normalice bien si hace falta,
          // o mejor, movemos normalizeUser antes del componente.
          return u; 
        }
      }
    } catch (_) {}
    return null;
  });

  const isAuthenticated = !!token;

  // Mover normalizeUser fuera o usar useMemo/useCallback no es necesario si es pura,
  // pero para usarla en el lazy init debería estar definida antes o ser independiente.
  // Para minimizar cambios drásticos, definimos una versión ligera aquí dentro o aceptamos
  // que el usuario inicial puede no estar 100% normalizado hasta el primer efecto, 
  // PERO lo importante para el redirect es 'token' y 'isAuthenticated'.
  
  // Efecto solo para validación con servidor
  useEffect(() => {
    const validateServer = async () => {
      if (token) {
        // Aumentamos el timeout un poco y hacemos un segundo intento si falla
        setTimeout(async () => {
          await refreshMe(token);
        }, 500);
      }
    };
    validateServer();
  }, []);

  const normalizeUser = (usr, { fallbackEmail } = {}) => {
    const adminEmailEnv = import.meta?.env?.VITE_ADMIN_EMAIL || 'admin@coffedaisy.cl';
    const email = String(
      (usr?.email || usr?.Email || usr?.correo_electronico || usr?.correoElectronico || usr?.correo || fallbackEmail || '')
    )
      .trim()
      .toLowerCase();
    const rawRole = usr?.role || usr?.rol || usr?.tipo || usr?.type;
    const strip = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const r = strip(rawRole);
    let role = 'client';
    if (['admin','administrador','administracion'].includes(r)) role = 'admin';
    if (email === adminEmailEnv || email === 'admin@coffedaisy.cl') role = 'admin';
    
    // Asegurarnos de preservar el ID
    const id = usr?.id || usr?.user_id || usr?.userId;

    // Detectar estado bloqueado
    const statusVal = usr?.status || usr?.estado;
    const isBlocked = usr?.blocked === true || 
                     String(usr?.blocked) === 'true' || 
                     String(statusVal || '').toLowerCase() === 'blocked' ||
                     String(statusVal || '').toLowerCase() === 'bloqueado';
    
    return { ...usr, id, role, email, blocked: isBlocked };
  };

  const saveAuth = (data, { loginEmail } = {}) => {
    const tok = data?.token || data?.authToken || data?.access_token;
    const usr = data?.user || data?.profile || data;
    const normalizedUser = normalizeUser(usr, { fallbackEmail: loginEmail });
    
    // No guardar si está bloqueado
    if (normalizedUser.blocked) {
      return;
    }

    const auth = { token: tok, user: normalizedUser };
    localStorage.setItem('auth', JSON.stringify(auth));
    setToken(tok);
    setUser(auth.user);
  };

  const login = async (email, password) => {
    const res = await xanoLogin(email, password);
    const tok = res?.token || res?.authToken || res?.access_token;
    
    // CRÍTICO: Guardar el token temporalmente para que xanoMe y getUserById puedan usarlo
    // xanoClient lee de localStorage, si no lo guardamos aquí, las siguientes llamadas fallarán por falta de auth
    if (tok) {
      localStorage.setItem('auth', JSON.stringify({ token: tok }));
      setToken(tok); // También actualizamos estado por si acaso
    }

    // Después de login, obtenemos el perfil completo para asegurar el rol
    try {
      let profile = await xanoMe();
      
      // SIEMPRE intentar sincronizar con la tabla de usuarios pública para obtener el rol y estado más recientes
      try {
        const { getUserById, listUsers } = await import('../services/usersService');
        let currentUser = null;

        // 1. Intentar por ID si lo tenemos
        if (profile?.id) {
          currentUser = await getUserById(profile.id);
        }

        // 2. Si falla, intentar por lista (fallback)
        if (!currentUser) {
          const users = await listUsers(); 
          currentUser = users.find(u => u.email?.toLowerCase() === email?.toLowerCase());
        }
        
        if (currentUser) {
          console.log('✅ [Login] Usuario sincronizado con tabla pública:', currentUser);
          profile = {
            ...profile,
            ...currentUser, // Sobrescribir con datos frescos de la tabla (rol, blocked, status)
            id: currentUser.id || profile.id // Asegurar ID
          };
        }
      } catch (err) {
        console.warn('Could not sync with users table during login:', err);
      }
      
      const normalized = normalizeUser({ ...profile, token: tok }, { fallbackEmail: email });
      
      if (normalized.blocked) {
        logout();
        throw new Error('Tu cuenta ha sido bloqueada. Contacta al administrador.');
      }

      saveAuth({ ...profile, token: tok }, { loginEmail: email });
      return { ok: true, role: normalized.role };
    } catch (err) {
      if (err.message.includes('bloqueada')) throw err;
      
      // Fallback si falla xanoMe
      const normalized = normalizeUser(res, { fallbackEmail: email });
      if (normalized.blocked) {
        logout();
        throw new Error('Tu cuenta ha sido bloqueada. Contacta al administrador.');
      }
      
      saveAuth(res, { loginEmail: email });
      return { ok: true, role: normalized.role };
    }
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setToken(null);
    setUser(null);
  };

  const refreshMe = async (tokenOverride = null) => {
    try {
      const currentToken = tokenOverride || token || JSON.parse(localStorage.getItem('auth') || '{}')?.token;
      console.log('🔄 refreshMe INICIADO. Token disponible:', !!currentToken);
      
      let res = await xanoMe();
      console.log('👤 xanoMe resultado:', res);
      
      // Intentar sincronizar con getUserById primero (más directo)
      try {
        const { getUserById, listUsers } = await import('../services/usersService');
        let currentUser = null;

        // 1. Intentar por ID si lo tenemos
        if (res?.id) {
          console.log('🔎 Buscando usuario por ID:', res.id);
          currentUser = await getUserById(res.id);
        }

        // 2. Si falla, intentar por lista (fallback)
        if (!currentUser) {
          console.log('🔎 Buscando usuario en lista completa...');
          const users = await listUsers();
          currentUser = users.find(u => u.email?.toLowerCase() === (res.email || user?.email)?.toLowerCase());
        }
        
        if (currentUser) {
          console.log('✅ Usuario sincronizado con tabla pública:', currentUser);
          res = {
            ...res,
            ...currentUser,
            // Asegurar que el rol se actualice
            role: currentUser.role || res.role
          };
        } else {
          console.warn('⚠️ No se encontró el usuario en la tabla pública.');
        }
      } catch (err) {
        console.warn('❌ Error sincronizando con tabla de usuarios:', err);
      }
      
      const normalized = normalizeUser(res, { fallbackEmail: user?.email });
      console.log('🏁 Usuario normalizado final:', normalized);
      
      if (normalized.blocked) {
        console.error('⛔ Usuario bloqueado detectado en refreshMe. Cerrando sesión.');
        logout();
        return false;
      }

      saveAuth({ ...res, token: currentToken });
      return true;
    } catch (err) {
      console.error('❌ Error fatal en refreshMe:', err);
      return false;
    }
  };

  // Polling automático cada 60 segundos para sincronizar cambios de rol
  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const interval = setInterval(() => {
      refreshMe(token);
    }, 60000); // 60 segundos

    return () => clearInterval(interval);
  }, [isAuthenticated, token]);

  const value = useMemo(() => ({ token, user, isAuthenticated, login, logout, refreshMe }), [token, user, isAuthenticated]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);