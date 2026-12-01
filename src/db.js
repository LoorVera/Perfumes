/* ACCESO A DATOS
 * Dos adaptadores con la misma interfaz (Adapter):
 *  - FirebaseAdapter: Firestore + Firebase Storage + Firebase Auth; todos ven los mismos productos.
 *  - LocalAdapter: base local del navegador (localStorage), se usa si Firebase no está configurado.
 * ProductoRepository elige uno y es lo único que usa el resto de la app.
 * (En el sitio original había un SupabaseAdapter; se ha sustituido por Firebase.) */
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { db, auth, storage, firebaseConfigurado } from './firebase/config.js';
import { CATALOGO_BASE } from './factory.js';

const COLECCION = 'productos';
const BUCKET = 'productos-img'; // carpeta en Firebase Storage
const CLAVE_LOCAL = 'perfumeria-productos';

export class FirebaseAdapter {
  remoto = true;

  constructor(firestore = db, firebaseAuth = auth, firebaseStorage = storage, tabla = COLECCION, bucket = BUCKET) {
    this.db = firestore;
    this.auth = firebaseAuth;
    this.storage = firebaseStorage;
    this.tabla = tabla;
    this.bucket = bucket;
  }

  // --- Productos (Firestore) ---
  async listar() {
    const q = query(collection(this.db, this.tabla), orderBy('nombre'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => this.#mapear(d));
  }

  #mapear(d) {
    const data = d.data();
    return { ...data, id: d.id, precio: Number(data.precio) };
  }

  async guardar(producto) {
    const { id, ...datos } = producto;
    const limpio = { ...datos, precio: Number(datos.precio) };
    // Sin id se inserta uno nuevo; con id se actualiza
    if (id !== undefined && id !== null && id !== '') {
      await updateDoc(doc(this.db, this.tabla, String(id)), limpio);
    } else {
      await addDoc(collection(this.db, this.tabla), limpio);
    }
  }

  async eliminar(id) {
    await deleteDoc(doc(this.db, this.tabla, String(id)));
  }

  // --- Imágenes (Firebase Storage) ---
  async subirImagen(blob) {
    const ruta = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
    const referencia = ref(this.storage, `${this.bucket}/${ruta}`);
    await uploadBytes(referencia, blob, { contentType: 'image/png' });
    return getDownloadURL(referencia);
  }

  // Observer remoto: avisa cuando alguien cambia la colección (tiempo real)
  suscribir(callback) {
    return onSnapshot(collection(this.db, this.tabla), () => callback());
  }

  // --- Sesión del administrador (Firebase Auth) ---
  async sesion() {
    return this.auth.currentUser ?? null;
  }

  async iniciarSesion(correo, clave) {
    await signInWithEmailAndPassword(this.auth, correo, clave);
  }

  async cerrarSesion() {
    await signOut(this.auth);
  }

  // Llama a callback con la sesión actual cada vez que cambia; devuelve la cancelación.
  alCambiarSesion(callback) {
    return onAuthStateChanged(this.auth, callback);
  }
}

export class LocalAdapter {
  remoto = false;

  constructor(clave = CLAVE_LOCAL) {
    this.clave = clave;
  }

  #listeners = new Set(); // observadores locales (tiempo real en modo sin Firebase)

  #leerTodo() {
    try { return JSON.parse(localStorage.getItem(this.clave)) ?? []; } catch { return []; }
  }

  #escribirTodo(lista) {
    try { localStorage.setItem(this.clave, JSON.stringify(lista)); } catch { /* sin espacio o bloqueado */ }
    this.#notificar();
  }

  #notificar() {
    for (const cb of this.#listeners) { try { cb(); } catch { /* ignorar errores de observadores */ } }
  }

  async listar() { return this.#leerTodo().map((p) => ({ ...p, precio: Number(p.precio) })); }

  async contar() { return this.#leerTodo().length; }

  async guardar(producto) {
    const lista = this.#leerTodo();
    const { id, ...datos } = producto;
    const limpio = { ...datos, precio: Number(datos.precio) };
    if (id !== undefined && id !== null && id !== '') {
      const i = lista.findIndex((p) => String(p.id) === String(id));
      if (i >= 0) lista[i] = { ...lista[i], ...limpio, id: lista[i].id };
      else lista.push({ ...limpio, id });
    } else {
      const nuevoId = lista.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
      lista.push({ ...limpio, id: nuevoId });
    }
    this.#escribirTodo(lista);
  }

  async eliminar(id) {
    this.#escribirTodo(this.#leerTodo().filter((p) => String(p.id) !== String(id)));
  }

  async subirImagen(blob) {
    // Sin Firebase Storage, se guarda la imagen embebida como data URL.
    return new Promise((resolver, rechazar) => {
      const lector = new FileReader();
      lector.onload = () => resolver(lector.result);
      lector.onerror = () => rechazar(lector.error);
      lector.readAsDataURL(blob);
    });
  }

  // Observer local: avisa a los suscriptores tras cada cambio; devuelve la cancelación.
  suscribir(callback) {
    this.#listeners.add(callback);
    return () => this.#listeners.delete(callback);
  }

  async sesion() { return null; }
  async iniciarSesion() { throw new Error('Firebase no está configurado.'); }
  async cerrarSesion() {}
  alCambiarSesion(callback) { callback(null); return () => {}; }
}

export class ProductoRepository {
  constructor(adapter = firebaseConfigurado() ? new FirebaseAdapter() : new LocalAdapter()) {
    this.adapter = adapter;
  }

  get remoto() { return this.adapter.remoto; }

  // Solo la base local se siembra desde el código; Firestore se siembra con scripts/seed.mjs
  async inicializar(semilla = CATALOGO_BASE) {
    if (this.remoto) return;
    if (this._sembrado) return this._sembrado; // evita sembrar dos veces en paralelo
    this._sembrado = (async () => {
      if (await this.adapter.contar() > 0) return;
      for (const producto of semilla) {
        const { id, ...datos } = producto;
        await this.adapter.guardar({ ...datos, id });
      }
    })();
    return this._sembrado;
  }

  listar() { return this.adapter.listar(); }
  guardar(producto) { return this.adapter.guardar(producto); }
  eliminar(id) { return this.adapter.eliminar(id); }
  suscribir(callback) { return this.adapter.suscribir(callback); }
}
