/* ABSTRACT FACTORY (creacional)
 * Cada fábrica concreta crea una familia de objetos coherentes:
 * un Perfume y su Envase, según la categoría (hombre, mujer, unisex). */

export class Perfume {
  constructor({ id, nombre, precio, notas, categoria, imagen }) {
    Object.assign(this, { id, nombre, precio: Number(precio), notas, categoria, imagen });
  }
}

export class Envase {
  constructor(tipo, color) {
    this.tipo = tipo;
    this.color = color;
  }
}

// Fábrica abstracta
export class PerfumeFactory {
  crearPerfume() { throw new Error('crearPerfume no implementado'); }
  crearEnvase() { throw new Error('crearEnvase no implementado'); }
}

export class PerfumeHombreFactory extends PerfumeFactory {
  crearPerfume(datos) { return new Perfume({ ...datos, categoria: 'Hombre' }); }
  crearEnvase() { return new Envase('Frasco rectangular', '#8B7355'); }
}

export class PerfumeMujerFactory extends PerfumeFactory {
  crearPerfume(datos) { return new Perfume({ ...datos, categoria: 'Mujer' }); }
  crearEnvase() { return new Envase('Frasco curvo', '#D4AF62'); }
}

export class PerfumeUnisexFactory extends PerfumeFactory {
  crearPerfume(datos) { return new Perfume({ ...datos, categoria: 'Unisex' }); }
  crearEnvase() { return new Envase('Frasco cilíndrico', '#F5E6C8'); }
}

export const FABRICAS = {
  hombre: new PerfumeHombreFactory(),
  mujer: new PerfumeMujerFactory(),
  unisex: new PerfumeUnisexFactory(),
};

// Productos iniciales: el cliente solo conoce la fábrica, no las clases concretas.
// Mismos datos que el sitio original; se usan para sembrar Firestore (scripts/seed.mjs)
// y como modo local cuando Firebase no está configurado.
export const CATALOGO_BASE = [
  { id: 1, nombre: 'Aqua Noir', imagen: 'img/perfumes/aqua-noir.png', precio: 45, notas: 'Cítrico, madera', tipo: 'hombre' },
  { id: 2, nombre: 'Rosa Velvet', imagen: 'img/perfumes/rosa-velvet.png', precio: 52, notas: 'Rosa, vainilla', tipo: 'mujer' },
  { id: 3, nombre: 'Ámbar Sol', imagen: 'img/perfumes/ambar-sol.png', precio: 48, notas: 'Ámbar, almizcle', tipo: 'unisex' },
  { id: 4, nombre: 'Cedro Intenso', imagen: 'img/perfumes/cedro-intenso.png', precio: 55, notas: 'Cedro, cuero', tipo: 'hombre' },
  { id: 5, nombre: 'Jazmín Luna', imagen: 'img/perfumes/jazmin-luna.png', precio: 50, notas: 'Jazmín, sándalo', tipo: 'mujer' },
  { id: 6, nombre: 'Brisa Verde', imagen: 'img/perfumes/brisa-verde.png', precio: 40, notas: 'Té verde, menta', tipo: 'unisex' },
];

export function construirCatalogo(registros = CATALOGO_BASE) {
  return registros.map(({ tipo, ...datos }) => {
    const fabrica = FABRICAS[tipo] || FABRICAS.unisex;
    return { perfume: fabrica.crearPerfume(datos), envase: fabrica.crearEnvase() };
  });
}

// Resuelve la ruta de la imagen: URLs absolutas se dejan tal cual;
// las rutas relativas del sitio se sirven desde public/ (raíz "/").
export function srcDeImagen(imagen) {
  if (!imagen) return '';
  if (/^(https?:)?\/\//.test(imagen) || imagen.startsWith('/') || imagen.startsWith('data:')) return imagen;
  return `/${imagen}`;
}
