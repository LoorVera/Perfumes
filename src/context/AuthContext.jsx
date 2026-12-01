import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from '../firebase/config.js';
import { esAdmin } from '../firebase/roles.js';

/* Autenticación de usuarios (Firebase Auth).
 * - Usuarios: email/contraseña + registro.
 * - Admin: mismo login; `admin` es true si `esAdmin(user)` (claim admin/role o correo admin).
 * El panel `/admin` tiene su propio acceso y exige rol admin; las reglas de
 * Firestore/Storage son la garantía real. */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [cargando, setCargando] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      setCargando(false);
      return undefined;
    }
    const cancelar = onAuthStateChanged(auth, async (u) => {
      setUser(u ?? null);
      setAdmin(u ? await esAdmin(u) : false);
      setCargando(false);
    });
    return cancelar;
  }, []);

  async function iniciarSesion(correo, clave) {
    if (!auth) throw new Error('Firebase no está configurado.');
    await signInWithEmailAndPassword(auth, correo.trim(), clave);
  }

  async function registrar(nombre, correo, clave) {
    if (!auth) throw new Error('Firebase no está configurado.');
    const cred = await createUserWithEmailAndPassword(auth, correo.trim(), clave);
    if (nombre?.trim()) {
      await updateProfile(cred.user, { displayName: nombre.trim() });
    }
    return cred.user;
  }

  async function cerrarSesion() {
    if (!auth) return;
    await signOut(auth);
  }

  const valor = useMemo(
    () => ({ user, admin, cargando, iniciarSesion, registrar, cerrarSesion }),
    [user, admin, cargando]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
