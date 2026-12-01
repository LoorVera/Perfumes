# R-Factoria Perfumes

Sitio de perfumes reescrito en **React + Vite** y conectado a **Firebase** (Firestore, Firebase Auth y Firebase Storage).
**Supabase se ha eliminado por completo.**

El proyecto es una reescritura del sitio original `https://github.com/LoorVera/Perfumes`: mismo contexto, mismos textos, mismas imágenes, misma paleta de colores y mismos datos iniciales, pero ahora como aplicación React con base de datos en Firebase.

## Contexto

Tienda de fragancias ("R-Factoria Perfumes", español). Páginas:

- **/** (`Home`): hero, cifras, familias olfativas (Amaderadas, Florales, Cítricas, Orientales), ¿por qué elegirnos?, testimonios. **Botón flotante** (`.fab`) que muestra/oculta la lista de productos sin salir de Home.
- **/productos** (`Productos`): catálogo de perfumes + carrito + envío del pedido por **WhatsApp** (`wa.me`, número `593939779793`, configurable con `VITE_WHATSAPP_NUMBER`). El carrito persiste en `localStorage` (`carrito-perfumes`).
- **/contactos** (`Contactos`): información de contacto + formulario por correo (`mailto`).
- **/login** (`Login`): **inicio de sesión para usuarios** con Firebase Auth (email/contraseña) + **registro**; el administrador puede entrar aquí o en `/admin`.
- **/admin** (`Admin`): **panel admin oculto**; solo se abre con inicio de sesión. Con Firebase, correo + contraseña verificados por Firebase Auth + rol admin (`esAdmin`); si no coincide, eres **usuario normal**. Alta, edición y baja de productos; **imagen por URL** (`http(s)://...` o `/img/...`, sin subida de archivo). Tiempo real con `onSnapshot`.

Categorías de producto: `hombre`, `mujer`, `unisex`. Cada categoría define su familia con una **Abstract Factory** (`src/factory.js`): `PerfumeHombreFactory`, `PerfumeMujerFactory`, `PerfumeUnisexFactory`, produciendo `Perfume` + `Envase`
(`Frasco rectangular #8B7355`, `Frasco curvo #D4AF62`, `Frasco cilíndrico #F5E6C8`).

Datos iniciales (`CATALOGO_BASE`, mismos que el sitio original):

| nombre | precio | notas | tipo | imagen |
|---|---|---|---|---|
| Aqua Noir | 45 | Cítrico, madera | hombre | img/perfumes/aqua-noir.png |
| Rosa Velvet | 52 | Rosa, vainilla | mujer | img/perfumes/rosa-velvet.png |
| Ámbar Sol | 48 | Ámbar, almizcle | unisex | img/perfumes/ambar-sol.png |
| Cedro Intenso | 55 | Cedro, cuero | hombre | img/perfumes/cedro-intenso.png |
| Jazmín Luna | 50 | Jazmín, sándalo | mujer | img/perfumes/jazmin-luna.png |
| Brisa Verde | 40 | Té verde, menta | unisex | img/perfumes/brisa-verde.png |

## Paleta de colores

Variables CSS originales (`src/styles/style.css`), sin cambios:

- `--color-fondo`: `#0A0A0A` — fondo general, encabezado y pie
- `--color-marca`: `#D4AF62` — nombre de marca y botones principales (dorado)
- `--color-titulo`: `#F5E6C8` — títulos
- `--color-texto`: `#FFFFFF` — texto normal
- `--color-tarjeta`: `#252525` — tarjetas de productos
- `--color-borde`: `#8B7355` — bordes y detalles
- `--color-sobre-marca`: `#0A0A0A` — texto sobre botones dorados

Tipografías: `Georgia, "Times New Roman", serif` (títulos) y `"Segoe UI", Arial, sans-serif` (texto).
`--radio: 10px`, `--sombra: 0 4px 14px rgba(0,0,0,0.5)`, `--espacio: 1.25rem`, `--ancho-max: 1100px`.
Estilos originales conservados: `style.css`, `contacto.css`, `admin.css`.

## Requisitos

- Node.js 18+ (probado en Node 26)
- Un proyecto Firebase (plan gratuito Spark sirve): https://console.firebase.google.com

## Instalación

```bash
npm install
cp .env.example .env.local   # y rellena tus claves de Firebase
npm run dev
```

Sin claves de Firebase reales la app arranca en **modo local**: usa `localStorage`, siembra los 6 productos iniciales. `/admin` sigue oculto y, sin Firebase, pide correo + contraseña admin (`VITE_FIREBASE_ADMIN_EMAIL` + `VITE_FIREBASE_ADMIN_PASSWORD`, no se commitean); si no coincide, eres usuario normal.

## Configurar Firebase

1. Crea un proyecto en Firebase Console.
2. **Añade una app web** y copia la configuración a `.env.local`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=tu-proyecto
   VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_ADMIN_EMAIL=tu-admin@ejemplo.com
   ```
   Las claves web de Firebase son públicas por diseño; la seguridad la dan las **reglas**.
3. **Firestore**: crea la base de datos (modo producción). La colección `productos` se siembra con `npm run seed` o se crea desde `/admin`.
4. **Firebase Auth**: habilita *Email/Password* y crea el usuario administrador (`Authentication > Users > Add user`, "Auto Confirm"). Usa ese mismo correo en `VITE_FIREBASE_ADMIN_EMAIL` y en `firestore.rules` / `storage.rules`.
5. **Storage**: (opcional) crea el bucket. El panel admin usa **URLs de imagen**; no sube archivos. `FirebaseAdapter.subirImagen` queda disponible pero no se usa desde `/admin`.
6. **Reglas**: publica `firestore.rules` y `storage.rules` (Consola o Firebase CLI `firebase deploy --only firestore:rules,storage`). Revisa el correo de administrador en ambos archivos.

### Rol de administrador

Un usuario autenticado es **admin** si tiene el custom claim `admin: true`, el claim `role: 'admin'`, o su correo coincide con `VITE_FIREBASE_ADMIN_EMAIL` / el correo en `firestore.rules` y `storage.rules` (`src/firebase/roles.js` `esAdmin`). La UI de `/admin` solo se muestra a admins, y las reglas de Firestore/Storage son la garantía real. Otorga el rol con credenciales de administrador de Firebase:

```bash
GOOGLE_APPLICATION_CREDENTIALS=ruta/a/service-account.json \
FIREBASE_PROJECT_ID=tu-proyecto npm run set-admin -- admin@ejemplo.com
```

El admin debe **cerrar sesión y volver a entrar** para refrescar el token. Con `role: 'admin'` o `admin: true`, el correo exacto ya no es necesario. Cambia igualmente `andresloorvera1@gmail.com` en `firestore.rules` / `storage.rules` por tu admin si usas el fallback por correo.

### Sembrar Firestore (opcional)

Con credenciales de administrador de Firebase (`GOOGLE_APPLICATION_CREDENTIALS`, clave de cuenta de servicio; nunca se sube al repo):

```bash
FIREBASE_PROJECT_ID=tu-proyecto npm run seed
```

### Desplegar (opcional, Firebase Hosting)

```bash
npm run build
npx firebase-tools deploy
```

## Scripts

- `npm run dev` — servidor de desarrollo Vite
- `npm run build` — build de producción en `dist/`
- `npm run preview` — previsualizar el build
- `npm run seed` — sembrar Firestore con los productos iniciales
- `npm run set-admin -- correo@dominio.com` — otorgar rol admin (custom claims)

## Estructura

```
src/
  main.jsx                 punto de entrada React
  App.jsx                  rutas (react-router-dom)
  factory.js               Abstract Factory: Perfume/Envase + CATALOGO_BASE
  adapter.js               Adapter: WhatsApp + localStorage; NUMERO_WHATSAPP
  db.js                    ProductoRepository + FirebaseAdapter + LocalAdapter
  firebase/config.js       inicialización Firebase (Firestore/Auth/Storage)
  firebase/roles.js        rol admin (custom claims admin/role + correo)
  context/CartContext.jsx  carrito (Observer en React) + persistencia
  context/AuthContext.jsx  usuarios (Firebase Auth) + flag admin
  layout/                  Navbar (logo a la izquierda, sin "Productos"), Footer, Layout
  components/ProductCard.jsx
  components/ProductosPanel.jsx  catálogo + carrito + WhatsApp, tiempo real, reutilizable (Home + /productos)
  pages/                   Home, Productos, Contactos, Admin, Login
  styles/                  style.css, contacto.css, admin.css + animations.css + navbar.css + login.css
public/img/                Logo + imágenes de perfumes (sin cambios)
scripts/seed.mjs           siembra Firestore con firebase-admin
scripts/set-admin.mjs      otorga rol admin (custom claims) con firebase-admin
firebase.json              configuración Firebase (Hosting + reglas)
firestore.rules            seguridad Firestore
storage.rules              seguridad Storage
firestore.indexes.json     índices Firestore
.env.example               variables de entorno (ver .env.local)
```

## Patrones conservados del original

- **Abstract Factory** (`factory.js`): familias Perfume + Envase por categoría.
- **Adapter** (`adapter.js`, `db.js`): WhatsApp, localStorage y Firebase tras una interfaz común.
- **Observer** (`CartContext`, `Firestore onSnapshot`): el carrito notifica a la UI; el catálogo se actualiza en vivo.
  En el original había un `SupabaseAdapter`; ahora es `FirebaseAdapter`. El fallback local (`IndexedDB` original) es `LocalAdapter` (localStorage).
