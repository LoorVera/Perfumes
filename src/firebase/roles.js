/* Rol de administrador.
 * Un usuario de Firebase Auth es admin si:
 *  - tiene claim `admin: true`, o
 *  - tiene claim `role: 'admin'`, o
 *  - su correo coincide con VITE_FIREBASE_ADMIN_EMAIL (fallback).
 * Las claims se otorgan con `npm run set-admin -- correo@dominio.com`.
 * Las reglas de Firestore/Storage (firestore.rules / storage.rules) son la
 * garantía real: la UI solo refleja lo que la base permite.
 * En modo local sin Firebase, `adminCredentialsMatch` compara correo + contraseña
 * con VITE_FIREBASE_ADMIN_EMAIL / VITE_FIREBASE_ADMIN_PASSWORD (no se commitean). */
import { ADMIN_EMAIL } from './config.js';

export { ADMIN_EMAIL };

export const ADMIN_PASSWORD = import.meta.env.VITE_FIREBASE_ADMIN_PASSWORD || '';

export async function esAdmin(user) {
  if (!user) return false;

  // Claims locales / explícitos (Firebase o usuario sintético)
  if (user.admin === true || user.role === 'admin') return true;

  const email = (user.email || '').toLowerCase();
  if (ADMIN_EMAIL && email === ADMIN_EMAIL.toLowerCase()) return true;

  try {
    const token = await user.getIdTokenResult();
    const claims = token.claims || {};
    return claims.admin === true || claims.role === 'admin';
  } catch {
    return false;
  }
}

// Modo local sin Firebase: correo + contraseña iguales al admin -> entra; caso contrario usuario normal.
export function adminCredentialsMatch(correo, clave) {
  return Boolean(
    ADMIN_PASSWORD &&
    ADMIN_EMAIL &&
    correo.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    clave === ADMIN_PASSWORD
  );
}
