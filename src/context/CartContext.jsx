import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Perfume } from '../factory.js';
import { LocalStorageAdapter } from '../adapter.js';

/* OBSERVER (comportamiento), versión React.
 * El carrito es el "Subject": en vez de una lista de observadores manuales,
 * expone su estado y los componentes se re-renderizan solos al cambiar.
 * La persistencia usa el mismo adapter de localStorage que el sitio original
 * (clave "carrito-perfumes"). */

const CLAVE_CARRITO = 'carrito-perfumes';
const storage = new LocalStorageAdapter();

const CartContext = createContext(null);

function cargarInicial() {
  // Los items guardados son datos planos; se rehidratan como Perfume.
  const guardados = storage.leer(CLAVE_CARRITO) ?? [];
  return guardados.map((i) => ({ perfume: new Perfume(i.perfume ?? i), cantidad: i.cantidad ?? 1 }));
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(cargarInicial);

  // Observador "CarritoStorage": persistir en cada cambio.
  useEffect(() => {
    storage.guardar(CLAVE_CARRITO, items);
  }, [items]);

  const agregar = (perfume) => {
    setItems((prev) => {
      const item = prev.find((i) => String(i.perfume.id) === String(perfume.id));
      if (item) {
        return prev.map((i) => (i === item ? { ...i, cantidad: i.cantidad + 1 } : i));
      }
      return [...prev, { perfume, cantidad: 1 }];
    });
  };

  const quitar = (id) => {
    setItems((prev) => {
      const item = prev.find((i) => String(i.perfume.id) === String(id));
      if (!item) return prev;
      if (item.cantidad <= 1) return prev.filter((i) => i !== item);
      return prev.map((i) => (i === item ? { ...i, cantidad: i.cantidad - 1 } : i));
    });
  };

  const vaciar = () => setItems([]);

  const total = useMemo(
    () => items.reduce((s, i) => s + i.perfume.precio * i.cantidad, 0),
    [items]
  );
  const cantidadTotal = useMemo(
    () => items.reduce((s, i) => s + i.cantidad, 0),
    [items]
  );

  const valor = { items, agregar, quitar, vaciar, total, cantidadTotal };

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
