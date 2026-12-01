/* Configuración de Firebase.
 * Los valores se leen de variables de entorno VITE_FIREBASE_* (archivo .env.local;
 * ver .env.example). Las claves web de Firebase son públicas por diseño: la
 * seguridad la dan las reglas (firestore.rules / storage.rules) y Firebase Auth.
 * Mientras falten valores reales, la app usa "modo local" sin Firebase. */
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const ADMIN_EMAIL = env.VITE_FIREBASE_ADMIN_EMAIL || '';

export function firebaseConfigurado() {
  const apiKey = firebaseConfig.apiKey;
  return Boolean(
    apiKey &&
    !String(apiKey).includes('TU-') &&
    firebaseConfig.projectId &&
    !String(firebaseConfig.projectId).includes('tu-proyecto') &&
    firebaseConfig.appId &&
    !String(firebaseConfig.appId).includes('000000000000')
  );
}

let app = null;
let db = null;
let auth = null;
let storage = null;

if (firebaseConfigurado()) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
}

export { app, db, auth, storage };
