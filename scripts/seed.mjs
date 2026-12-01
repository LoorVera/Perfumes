/* Siembra Firestore con los productos iniciales (mismos datos que CATALOGO_BASE).
 * Requiere credenciales de administrador de Firebase:
 *   GOOGLE_APPLICATION_CREDENTIALS=ruta/a/service-account.json
 *   FIREBASE_PROJECT_ID=tu-proyecto   (o VITE_FIREBASE_PROJECT_ID)
 * Uso: npm run seed
 * Solo inserta si la colección "productos" está vacía. */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { CATALOGO_BASE } from '../src/factory.js';

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;

const app = initializeApp({
  credential: applicationDefault(),
  projectId,
});

const db = getFirestore(app);
const productos = db.collection('productos');

const snapshot = await productos.limit(1).get();
if (!snapshot.empty) {
  console.log('La colección "productos" ya tiene datos; no se siembra nada.');
  process.exit(0);
}

const lote = db.batch();
for (const { id, ...datos } of CATALOGO_BASE) {
  const ref = productos.doc();
  lote.set(ref, { ...datos, precio: Number(datos.precio) });
}
await lote.commit();

console.log(`Sembrados ${CATALOGO_BASE.length} productos en Firestore.`);
process.exit(0);
