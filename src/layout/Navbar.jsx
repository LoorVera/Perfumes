import { NavLink, Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { cantidadTotal } = useCart();
  const location = useLocation();
  const enAdmin = location.pathname.startsWith('/admin');
  const enProductos = location.pathname.startsWith('/productos');

  return (
    <header>
      <nav>
        <ul>
          <li>
            <Link className="logo" to="/">
              <img src="/img/Logo.png" alt="R-Factoria Perfumes" />
            </Link>
          </li>
          <li><NavLink to="/">Home</NavLink></li>
          <li><NavLink to="/productos">Productos</NavLink></li>
          {enAdmin ? (
            <li><NavLink to="/admin">Admin</NavLink></li>
          ) : (
            <li><NavLink to="/contactos">Contacto</NavLink></li>
          )}
          {enProductos && !enAdmin && (
            <li>Carrito (<span id="contador" key={cantidadTotal}>{cantidadTotal}</span>)</li>
          )}
        </ul>
      </nav>
    </header>
  );
}
