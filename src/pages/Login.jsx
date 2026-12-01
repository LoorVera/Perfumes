import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/login.css';

/* Inicio de sesión para usuarios (Firebase Auth email/contraseña) + registro.
 * El administrador puede entrar aquí o en /admin (que exige rol admin). */
export default function Login() {
  const { iniciarSesion, registrar } = useAuth();
  const navigate = useNavigate();
  const [modo, setModo] = useState('login'); // 'login' | 'registro'
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      if (modo === 'registro') {
        await registrar(nombre, correo, clave);
      } else {
        await iniciarSesion(correo, clave);
      }
      navigate('/');
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="admin-form login-form" onSubmit={onSubmit}>
        <h1>{modo === 'registro' ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
        <p className="contacto-intro">
          {modo === 'registro'
            ? 'Regístrate con correo y contraseña.'
            : 'Accede con tu correo y contraseña.'}
        </p>

        {modo === 'registro' && (
          <label>Nombre
            <input
              name="nombre"
              autoComplete="name"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </label>
        )}

        <label>Correo
          <input
            name="correo"
            type="email"
            autoComplete="username"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </label>

        <label>Contraseña
          <input
            name="clave"
            type="password"
            autoComplete={modo === 'registro' ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={clave}
            onChange={(e) => setClave(e.target.value)}
          />
        </label>

        <p className="admin-error" hidden={!error}>{error}</p>

        <button type="submit" disabled={enviando}>
          {modo === 'registro' ? 'Crear cuenta' : 'Entrar'}
        </button>

        <p className="login-switch">
          {modo === 'registro' ? (
            <>¿Ya tienes cuenta? <button type="button" className="link" onClick={() => { setModo('login'); setError(''); }}>Inicia sesión</button></>
          ) : (
            <>¿No tienes cuenta? <button type="button" className="link" onClick={() => { setModo('registro'); setError(''); }}>Regístrate</button></>
          )}
        </p>

        <p className="login-admin">
          Administrador: <Link to="/admin">entrar al panel admin</Link>
        </p>
      </form>
    </div>
  );
}

function mensajeError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Correo o contraseña incorrectos.';
  }
  if (code.includes('email-already-in-use')) return 'Ese correo ya está registrado.';
  if (code.includes('weak-password')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (code.includes('invalid-email')) return 'Correo no válido.';
  if (code.includes('operation-not-allowed')) return 'Email/contraseña no está habilitado en Firebase Auth.';
  if (code.includes('configuration-not-found') || err?.message?.includes('Firebase no está configurado')) {
    return 'Firebase no está configurado.';
  }
  return err?.message || 'No se pudo iniciar sesión.';
}
