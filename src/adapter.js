/* ADAPTER (estructural)
 * 1) WhatsAppAdapter: adapta nuestro Pedido a la interfaz de WhatsApp (enlace wa.me).
 * 2) LocalStorageAdapter: adapta localStorage (setItem/getItem con strings)
 *    a una interfaz guardar/leer con objetos. */

// Número de WhatsApp para pedidos: código de país + número, sin "+" ni espacios.
export const NUMERO_WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || '593939779793';

// --- Adaptee: API externa con su propia interfaz ---
export const WhatsAppAPI = {
  enlace(numero, texto) {
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  },
  abrir(url) { window.open(url, '_blank', 'noopener'); },
};

// --- Interfaz objetivo (Target) ---
export class NotificadorPedidos {
  enviarPedido() { throw new Error('enviarPedido no implementado'); }
}

// --- Adapter ---
export class WhatsAppAdapter extends NotificadorPedidos {
  constructor(numero = NUMERO_WHATSAPP, api = WhatsAppAPI) {
    super();
    this.numero = numero;
    this.api = api;
  }

  formatear(pedido) {
    const lineas = pedido.items.map(
      ({ perfume, cantidad }) => `• ${perfume.nombre} (${perfume.categoria}) x${cantidad} = $${(perfume.precio * cantidad).toFixed(2)}`
    );
    return [
      '*Nuevo pedido de perfumes*',
      `Cliente: ${pedido.cliente}`,
      `Dirección: ${pedido.direccion}`,
      '',
      ...lineas,
      '',
      `*Total: $${pedido.total.toFixed(2)}*`,
    ].join('\n');
  }

  enviarPedido(pedido) {
    const url = this.api.enlace(this.numero, this.formatear(pedido));
    this.api.abrir(url);
  }
}

// --- Adapter para almacenamiento local ---
export class LocalStorageAdapter {
  guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin espacio o bloqueado */ }
  }

  leer(clave) {
    try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; }
  }
}
