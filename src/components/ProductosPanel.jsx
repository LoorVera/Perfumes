import { useEffect, useRef, useState } from 'react';
import { ProductoRepository } from '../db.js';
import { CATALOGO_BASE } from '../factory.js';
import { WhatsAppAdapter } from '../adapter.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from './ProductCard.jsx';

/* Catálogo + carrito + pedido por WhatsApp, reutilizable.
 * Tiempo real: `repo.suscribir` (Firestore `onSnapshot`, o observador local)
 * re-renderiza la lista cada vez que se agregan/editan/borran productos. */
const repo = new ProductoRepository();
const notificador = new WhatsAppAdapter();

export default function ProductosPanel() {
  const { items, quitar, vaciar, total } = useCart();
  const [registros, setRegistros] = useState([]);
  const [error, setError] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    let activo = true;

    async function pintarCatalogo() {
      try {
        const datos = await repo.listar();
        if (activo) { setRegistros(datos); setError(''); }
      } catch (err) {
        console.error(err);
        if (activo) setError('No se pudo cargar el catálogo. Intenta de nuevo más tarde.');
      }
    }

    (async () => {
      await repo.inicializar(CATALOGO_BASE);
      await pintarCatalogo();
    })();

    const cancelar = repo.suscribir(pintarCatalogo);

    return () => { activo = false; if (typeof cancelar === 'function') cancelar(); };
  }, []);

  function enviarPedido(e) {
    e.preventDefault();
    if (items.length === 0) { window.alert('El carrito está vacío.'); return; }
    const datos = new FormData(e.target);
    notificador.enviarPedido({
      cliente: String(datos.get('cliente') ?? '').trim(),
      direccion: String(datos.get('direccion') ?? '').trim(),
      items,
      total,
    });
    vaciar();
    e.target.reset();
  }

  return (
    <>
      <section id="catalogo" className="catalogo">
        {error ? (
          <p>{error}</p>
        ) : (
          registros.map((registro) => <ProductCard key={String(registro.id)} registro={registro} />)
        )}
      </section>

      <section className="carrito">
        <h2>Tu pedido</h2>
        <ul id="lista-carrito">
          {items.map(({ perfume, cantidad }) => (
            <li key={String(perfume.id)}>
              <span>{perfume.nombre} x{cantidad} - ${(perfume.precio * cantidad).toFixed(2)}</span>
              <button type="button" onClick={() => quitar(perfume.id)}>−</button>
            </li>
          ))}
        </ul>
        <p>Total: $<span id="total">{total.toFixed(2)}</span></p>
        <form id="form-pedido" ref={formRef} onSubmit={enviarPedido}>
          <input name="cliente" placeholder="Tu nombre" required />
          <input name="direccion" placeholder="Dirección de entrega" required />
          <button type="submit">Enviar pedido por WhatsApp</button>
        </form>
      </section>
    </>
  );
}
