import { useState } from 'react';
import ProductosPanel from '../components/ProductosPanel.jsx';

export default function Home() {
  const [mostrarProductos, setMostrarProductos] = useState(false);

  return (
    <>
      <section className="hero">
        <img className="hero-logo" src="/img/Logo.png" alt="R-Factoria Perfumes" />
        <h1>R-Factoria Perfumes</h1>
        <p>Descubre fragancias que cuentan tu historia. Esencias seleccionadas, frascos con carácter y pedidos directos por WhatsApp.</p>
      </section>

      <section className="seccion cifras">
        <div className="rejilla">
          <div className="tarjeta"><strong>+120</strong><p>Fragancias disponibles</p></div>
          <div className="tarjeta"><strong>3.500</strong><p>Clientes satisfechos</p></div>
          <div className="tarjeta"><strong>48 h</strong><p>Entrega promedio</p></div>
          <div className="tarjeta"><strong>4.9 / 5</strong><p>Valoración media</p></div>
        </div>
      </section>

      <section className="seccion">
        <h2>Nuestras familias olfativas</h2>
        <div className="rejilla">
          <div className="tarjeta"><h3>Amaderadas</h3><p>Cedro, sándalo y cuero para un aroma profundo y elegante.</p></div>
          <div className="tarjeta"><h3>Florales</h3><p>Rosa, jazmín y peonía en composiciones suaves y románticas.</p></div>
          <div className="tarjeta"><h3>Cítricas</h3><p>Bergamota, limón y mandarina: frescura para todos los días.</p></div>
          <div className="tarjeta"><h3>Orientales</h3><p>Ámbar, vainilla y especias para noches inolvidables.</p></div>
        </div>
      </section>

      <section className="seccion">
        <h2>¿Por qué elegirnos?</h2>
        <div className="rejilla">
          <div className="tarjeta"><h3>Calidad garantizada</h3><p>Trabajamos solo con esencias originales y de larga duración.</p></div>
          <div className="tarjeta"><h3>Pedido en un clic</h3><p>Arma tu carrito y envíalo por WhatsApp sin crear cuentas.</p></div>
          <div className="tarjeta"><h3>Asesoría personal</h3><p>Te ayudamos a elegir el perfume ideal según tu estilo.</p></div>
        </div>
      </section>

      <section className="seccion">
        <h2>Lo que dicen nuestros clientes</h2>
        <div className="rejilla">
          <blockquote className="tarjeta opinion">“Rosa Velvet es mi nuevo favorito, dura todo el día.”<footer>— Camila R.</footer></blockquote>
          <blockquote className="tarjeta opinion">“Pedí por WhatsApp y llegó en dos días. Excelente atención.”<footer>— Andrés M.</footer></blockquote>
          <blockquote className="tarjeta opinion">“Cedro Intenso es elegante sin ser pesado. Lo recomiendo.”<footer>— Luis P.</footer></blockquote>
        </div>
      </section>

      {mostrarProductos && (
        <section id="productos-home" className="seccion productos-flotante">
          <h2>Productos</h2>
          <ProductosPanel />
        </section>
      )}

      {/* Botón flotante en Home: muestra la lista de productos */}
      <button
        type="button"
        className="fab"
        onClick={() => setMostrarProductos((v) => !v)}
        aria-expanded={mostrarProductos}
        aria-controls="productos-home"
        aria-label={mostrarProductos ? 'Ocultar productos' : 'Ver productos'}
      >
        <span aria-hidden="true">{mostrarProductos ? '×' : '✦'}</span>
        <span className="fab-label">{mostrarProductos ? 'Ocultar productos' : 'Ver productos'}</span>
      </button>
    </>
  );
}
