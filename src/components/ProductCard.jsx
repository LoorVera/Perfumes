import { construirCatalogo, srcDeImagen } from '../factory.js';
import { useCart } from '../context/CartContext.jsx';

/* Una tarjeta de producto. Recibe el registro crudo de la base y lo convierte
 * con la fábrica correspondiente a su categoría (Abstract Factory). */
export default function ProductCard({ registro }) {
  const { agregar } = useCart();
  const [unidad] = construirCatalogo([registro]);
  const { perfume, envase } = unidad;

  return (
    <article className="producto" style={{ borderColor: envase.color }}>
      <div className="producto-img">
        {perfume.imagen ? (
          <img src={srcDeImagen(perfume.imagen)} alt={perfume.nombre} loading="lazy" />
        ) : null}
      </div>
      <h3>{perfume.nombre}</h3>
      <p>{perfume.categoria} · {envase.tipo}</p>
      <p>{perfume.notas}</p>
      <p><strong>${perfume.precio.toFixed(2)}</strong></p>
      <button type="button" onClick={() => agregar(perfume)}>Agregar</button>
    </article>
  );
}
