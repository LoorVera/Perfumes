/* Otorga el rol de administrador en Firebase Auth (custom claims).
 * Requiere credenciales de administrador de Firebase:
 *   GOOGLE_APPLICATION_CREDENTIALS=ruta/a/service-account.json
 *   FIREBASE_PROJECT_ID=tu-proyecto   (o VITE_FIREBASE_PROJECT_ID)
 * Uso: npm run set-admin -- admin@ejemplo.com
 * El usuario debe existir en Firebase Auth (Email/Password habilitado).
 * Tras ejecutarlo, el admin debe cerrar sesión y volver a entrar para refrescar el token. */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const correo = process.argv[2];

if (!correo) {
  console.error('Uso: npm run set-admin -- admin@ejemplo.com');
  process.exit(1);
}

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;

initializeApp({
  credential: applicationDefault(),
  projectId,
});

const auth = getAuth();
const user = await auth.getUserByEmail(correo);

// claims de rol: admin + role; conserva otras claims existentes
const claims = { ...(user.customClaims || {}), admin: true, role: 'admin' };
await auth.setCustomUserClaims(user.uid, claims);

console.log(`Rol admin otorgado a ${correo} (uid=${user.uid}). Cierra sesión y vuelve a entrar.`);
process.exit(0);
