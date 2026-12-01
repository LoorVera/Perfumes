import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, admin, cerrarSesion } = useAuth();

  async function salir() {
    await cerrarSesion();
  }

  return (
    <header>
      <nav className="navbar" aria-label="Principal">
        {/* Logo a la izquierda, sin partes de navegación extra */}
        <Link className="logo" to="/" aria-label="R-Factoria Perfumes · Inicio">
          <img src="/img/Logo.png" alt="R-Factoria Perfumes" />
        </Link>

        <div className="nav-right">
          <NavLink to="/contactos">Contacto</NavLink>
          {admin && <NavLink to="/admin">Admin</NavLink>}

          {user ? (
            <>
              <span className="nav-user" title={user.email || ''}>
                {user.displayName || user.email || 'Cuenta'}
              </span>
              <button type="button" className="nav-logout" onClick={salir}>Cerrar sesión</button>
            </>
          ) : (
            <NavLink to="/login" className="nav-login">Iniciar sesión</NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}
