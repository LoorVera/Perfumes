import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductoRepository } from '../db.js';
import { CATALOGO_BASE, srcDeImagen } from '../factory.js';
import { esAdmin, adminCredentialsMatch } from '../firebase/roles.js';
import '../styles/admin.css';

const repo = new ProductoRepository();
const FORM_VACIO = { id: '', nombre: '', precio: '', notas: '', tipo: 'hombre', imagen: '' };

/* Página de administración: alta, edición y baja de productos.
 * Con Firebase exige iniciar sesión (Firebase Auth); sin Firebase abre el panel directo. */
export default function Admin() {
  const adapter = repo.adapter;
  const navigate = useNavigate();

  const [mostrarLogin, setMostrarLogin] = useState(true); // panel oculto hasta inicio de sesión admin
  const [panel, setPanel] = useState(false);
  const [estado, setEstado] = useState('');
  const [salirVisible, setSalirVisible] = useState(false);
  const [errorLogin, setErrorLogin] = useState('');

  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(FORM_VACIO);
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const loginRef = useRef(null);

  async function cargarTabla() {
    try {
      const lista = await repo.listar();
      setProductos(lista);
    } catch (err) {
      window.alert(`No se pudo cargar la lista: ${err.message}`);
    }
  }

  async function abrirPanel() {
    setMostrarLogin(false);
    setPanel(true);
    setEstado(repo.remoto
      ? 'Conectado a Firebase: los cambios los ven todos los visitantes.'
      : 'Modo local: los cambios solo se ven en este navegador (Firebase sin configurar).');
    setSalirVisible(repo.remoto);
    await repo.inicializar(CATALOGO_BASE);
    await cargarTabla();
  }

  // Inicialización + tiempo real
  useEffect(() => {
    let activo = true;
    let cancelarSuscripcion = null;
    let cancelarAuth = null;

    (async () => {
      // Panel de admin oculto; solo se abre con inicio de sesión admin.
      // Con Firebase: correo + contraseña verificados por Firebase Auth + rol admin (`esAdmin`).
      // Caso contrario: no admin -> panel oculto; usuario normal.
      cancelarAuth = adapter.alCambiarSesion(async (user) => {
        if (!activo) return;
        if (await esAdmin(user)) {
          await abrirPanel();
        } else {
          setPanel(false); // ocultar panel admin
          setMostrarLogin(true);
          setErrorLogin(user ? 'Correo o contraseña de admin incorrectos: eres usuario normal.' : '');
          if (user) navigate('/'); // no admin -> usuario normal, fuera del panel admin
        }
      });
    })();

    return () => {
      activo = false;
      if (typeof cancelarSuscripcion === 'function') cancelarSuscripcion();
      if (typeof cancelarAuth === 'function') cancelarAuth();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Suscripción a cambios en vivo de la tabla
  useEffect(() => {
    if (!panel) return undefined;
    const cancelar = repo.suscribir(() => cargarTabla());
    return () => { if (typeof cancelar === 'function') cancelar(); };
  }, [panel]);

  function limpiarFormulario() {
    setForm(FORM_VACIO);
    setEditando(false);
  }

  async function iniciarSesion(e) {
    e.preventDefault();
    setErrorLogin('');
    const d = new FormData(e.target);
    const correo = String(d.get('correo') ?? '').trim();
    const clave = String(d.get('clave') ?? '');

    // Modo local sin Firebase: correo + contraseña de admin -> entra; caso contrario usuario normal.
    if (!repo.remoto) {
      e.target.reset();
      if (adminCredentialsMatch(correo, clave)) {
        await abrirPanel();
      } else {
        setPanel(false);
        navigate('/');
      }
      return;
    }

    try {
      await adapter.iniciarSesion(correo, clave); // Firebase verifica correo + contraseña
      e.target.reset();
      const user = adapter.auth?.currentUser ?? null;
      if (await esAdmin(user)) {
        // correo + contraseña de admin -> panel admin
        await abrirPanel();
      } else {
        // caso contrario: usuario normal; panel admin oculto
        setPanel(false);
        navigate('/');
      }
    } catch {
      setErrorLogin('Correo o contraseña incorrectos.');
    }
  }

  async function cerrarSesion() {
    await adapter.cerrarSesion();
    window.location.reload();
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      const producto = {
        nombre: form.nombre.trim(),
        precio: parseFloat(form.precio),
        notas: form.notas.trim(),
        tipo: form.tipo,
        imagen: form.imagen.trim(), // URL de imagen (http(s) o ruta /img/...); sin subida de archivo
      };
      if (form.id) producto.id = form.id; // sin id, la base asigna uno nuevo
      await repo.guardar(producto);
      limpiarFormulario();
      await cargarTabla();
    } catch (err) {
      window.alert(`No se pudo guardar: ${err.message}`);
    } finally {
      setGuardando(false);
    }
  }

  function editar(p) {
    setForm({
      id: String(p.id ?? ''),
      nombre: p.nombre ?? '',
      precio: String(p.precio ?? ''),
      notas: p.notas ?? '',
      tipo: p.tipo ?? 'hombre',
      imagen: p.imagen ?? '',
    });
    setEditando(true);
  }

  async function eliminar(p) {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return;
    try {
      await repo.eliminar(p.id);
    } catch (err) {
      return window.alert(err.message);
    }
    if (String(form.id) === String(p.id)) limpiarFormulario();
    await cargarTabla();
  }

  return (
    <>
      <h1>Administrar productos</h1>

      {/* Inicio de sesión (Firebase Auth) */}
      <form id="form-login" className="admin-form" hidden={!mostrarLogin} ref={loginRef} onSubmit={iniciarSesion}>
        <h2>Iniciar sesión</h2>
        <label>Correo <input name="correo" type="email" required autoComplete="username" /></label>
        <label>Contraseña <input name="clave" type="password" required autoComplete="current-password" /></label>
        <p id="error-login" className="admin-error" hidden={!errorLogin}>{errorLogin}</p>
        <button type="submit">Iniciar sesión</button>
      </form>

      <div id="panel" hidden={!panel}>
        <p id="estado-datos" className="admin-aviso">{estado}</p>
        <button type="button" id="salir" hidden={!salirVisible} onClick={cerrarSesion}>Cerrar sesión</button>

        <form id="form-producto" className="admin-form" onSubmit={guardar}>
          <h2 id="titulo-form">{editando ? `Editando: ${form.nombre}` : 'Nuevo producto'}</h2>
          <input type="hidden" name="id" value={form.id} readOnly />
          <label>Nombre <input name="nombre" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></label>
          <label>Precio ($) <input name="precio" type="number" min="0" step="0.01" required value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} /></label>
          <label>Notas olfativas <input name="notas" required value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></label>
          <label>Categoría
            <select name="tipo" required value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option value="hombre">Hombre</option>
              <option value="mujer">Mujer</option>
              <option value="unisex">Unisex</option>
            </select>
          </label>
          <label>Imagen URL
            <input
              name="imagen"
              type="text"
              inputMode="url"
              placeholder="https://... o /img/perfumes/aqua-noir.png"
              value={form.imagen}
              onChange={(e) => setForm({ ...form, imagen: e.target.value })}
            />
          </label>
          <img
            id="vista-previa"
            alt=""
            hidden={!form.imagen}
            src={form.imagen ? srcDeImagen(form.imagen) : undefined}
          />
          <div className="admin-botones">
            <button type="submit" disabled={guardando}>Guardar</button>
            <button type="button" id="cancelar" hidden={!editando} onClick={limpiarFormulario}>Cancelar edición</button>
          </div>
        </form>

        <table className="admin-tabla">
          <thead>
            <tr><th>Imagen</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th></th></tr>
          </thead>
          <tbody id="tabla-productos">
            {productos.map((p) => (
              <tr key={String(p.id)}>
                <td>{p.imagen ? <img src={srcDeImagen(p.imagen)} alt={p.nombre} /> : null}</td>
                <td>{p.nombre}</td>
                <td>{p.tipo}</td>
                <td>${Number(p.precio).toFixed(2)}</td>
                <td>
                  <button type="button" onClick={() => editar(p)}>Editar</button>
                  <button type="button" onClick={() => eliminar(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
