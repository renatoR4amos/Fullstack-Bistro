// src/services/dataService.js
// Capa de servicios integrada con API REST Spring Boot (/api/v1) y respaldo de constantes base para tests

import { apiRequest } from './apiClient.js';

// Constantes base conservadas para compatibilidad de pruebas unitarias Jasmine (Eval 2)
export const PLATOS_INICIALES = [
  { id: 1, nombre: "Promo 50 Piezas Mixtas", precio: 16990, precioOferta: 14990, enOferta: true, categoria: "Barcos & Mixtas", imagen: "/img/hero-promo50.jpg", desc: "50 piezas: 10 Rolls camarón queso cebollín panko, 10 hosomaki pollo teriyaki queso panko, 10 rolls salmón palta en sésamo, 10 rolls queso crema ciboulette y 10 crispy furai.", stock: 25, stockCritico: 5 },
  { id: 2, nombre: "Barco Acevichado Premium", precio: 18990, precioOferta: 16990, enOferta: true, categoria: "Barcos & Mixtas", imagen: "/img/hero-barco-acevichado.jpg", desc: "40 piezas: 10 rolls acevichados en ají amarillo, 10 rolls tempura camarón, 10 rolls salmón palta, 10 niguiris salmón flambeado al soplete y salsa unagi.", stock: 18, stockCritico: 4 },
  { id: 3, nombre: "Moly Signature Burger", precio: 9990, precioOferta: null, enOferta: false, categoria: "Burger & Grill", imagen: "/img/moly_burger_signature.jpg", desc: "Doble burger de vacuno 180g smash, doble cheddar americano, tocino crujiente, cebolla caramelizada y salsa tártara de la casa en pan brioche artesanal.", stock: 30, stockCritico: 6 },
  { id: 4, nombre: "Ceviche Mixto Tradicional", precio: 7990, precioOferta: 6990, enOferta: true, categoria: "Entradas", imagen: "/img/hero-ceviche.jpg", desc: "Reineta fresca en cubos, camarones ecuatorianos y calamares marinados en leche de tigre al cilantro, con choclo peruano, camote glaseado y cebolla morada.", stock: 15, stockCritico: 3 },
  { id: 5, nombre: "Ebi Furay Crispy", precio: 6500, precioOferta: null, enOferta: false, categoria: "Entradas", imagen: "/img/hero-ebi.jpg", desc: "6 camarones ecuatorianos calibre XL apanados en panko japonés, fritos al momento, acompañados de salsa agridulce teriyaki y dip de maracuyá.", stock: 20, stockCritico: 5 },
  { id: 6, nombre: "Handroll Pollo Tempura", precio: 4500, precioOferta: null, enOferta: false, categoria: "Entradas", imagen: "/img/hero-handroll.jpg", desc: "Cono crocante apanado en panko relleno de filete de pollo tempura, abundante queso crema y cebollín fresco, bañado con salsa unagi.", stock: 3, stockCritico: 5 },
  { id: 7, nombre: "Gohan Salmon Palta", precio: 8500, precioOferta: 7500, enOferta: true, categoria: "Bowls & Gohan", imagen: "/img/hero-gohan.jpg", desc: "Bowl con base de arroz sushi sazonado, 120g de salmón fresco en cubos, palta hass en abanico, queso crema philadelphia, cebollín y sésamo tostado.", stock: 22, stockCritico: 4 },
  { id: 8, nombre: "Bacon Cheese Burger", precio: 8990, precioOferta: null, enOferta: false, categoria: "Burger & Grill", imagen: "/img/moly_burger_bacon.jpg", desc: "Carne angus 180g a la parrilla, triple lámina de queso cheddar derretido, tiras de tocino crocante y salsa barbecue artesanal en pan brioche con mantequilla.", stock: 14, stockCritico: 4 },
  { id: 9, nombre: "Salchipapas Supremas", precio: 6990, precioOferta: null, enOferta: false, categoria: "Acompanamientos", imagen: "/img/sagrado_bajon_salchipapas.jpg", desc: "Porción abundante de papas fritas rústicas crocantes, salchichas ahumadas grilladas, queso cheddar fundido y lluvia de ciboulette fresco.", stock: 2, stockCritico: 5 },
  { id: 10, nombre: "Torta Imperial 100 Piezas", precio: 25990, precioOferta: 22990, enOferta: true, categoria: "Barcos & Mixtas", imagen: "/img/hero-torta100.jpg", desc: "100 piezas premium: 20 hot rolls en panko, 20 rolls en palta, 20 rolls en salmón, 20 hosomakis mixtos y 20 bocados crispy especiales con 4 salsas.", stock: 10, stockCritico: 2 },
  { id: 11, nombre: "Limonada Menta Jengibre", precio: 3500, precioOferta: null, enOferta: false, categoria: "Bebidas", imagen: "/img/bebida_limonada.jpg", desc: "Limonada frappé 500cc elaborada con limones naturales exprimidos al momento, hojas de menta maceradas, jengibre fresco y hielo granizado.", stock: 40, stockCritico: 10 },
  { id: 12, nombre: "Cerveza Artesanal Schop", precio: 4500, precioOferta: null, enOferta: false, categoria: "Bebidas", imagen: "/img/bebida_cerveza.jpg", desc: "Schop 500cc de cerveza artesanal nacional estilo American Pale Ale (APA), notas cítricas, amargor balanceado y espuma cremosa servida bien fría.", stock: 25, stockCritico: 8 },
  { id: 13, nombre: "Bebida en Lata 350cc", precio: 2000, precioOferta: null, enOferta: false, categoria: "Bebidas", imagen: "/img/bebida_lata.jpg", desc: "Lata individual de 350cc servida con vaso de hielo y rodaja de limón. Variedad a elección: Coca-Cola original, Sin Azúcar, Sprite o Fanta.", stock: 50, stockCritico: 15 }
];

export const CATEGORIAS_INICIALES = [
  "Barcos & Mixtas",
  "Burger & Grill",
  "Entradas",
  "Bowls & Gohan",
  "Acompanamientos",
  "Bebidas"
];

// ----------------- PRODUCTOS (/api/v1/productos) -----------------
export async function getProductos(categoria) {
  const qs = categoria ? `?categoria=${encodeURIComponent(categoria)}` : '';
  return apiRequest(`/api/v1/productos${qs}`);
}

export async function getOfertas() {
  return apiRequest('/api/v1/productos/ofertas');
}

export async function getProductosStockCritico() {
  return apiRequest('/api/v1/productos/stock-critico');
}

export async function getProductoById(id) {
  return apiRequest(`/api/v1/productos/${id}`);
}

export async function crearProducto(nuevo) {
  return apiRequest('/api/v1/productos', {
    method: 'POST',
    body: JSON.stringify({
      nombre: nuevo.nombre,
      precio: Number(nuevo.precio),
      precioOferta: nuevo.precioOferta ? Number(nuevo.precioOferta) : null,
      enOferta: Boolean(nuevo.enOferta),
      categoria: nuevo.categoria,
      imagen: nuevo.imagen || '/img/hero-ceviche.jpg',
      desc: nuevo.desc || '',
      stock: Number(nuevo.stock ?? 10),
      stockCritico: Number(nuevo.stockCritico ?? 5)
    })
  });
}

export async function actualizarProducto(id, datos) {
  return apiRequest(`/api/v1/productos/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nombre: datos.nombre,
      precio: Number(datos.precio),
      precioOferta: datos.precioOferta ? Number(datos.precioOferta) : null,
      enOferta: Boolean(datos.enOferta),
      categoria: datos.categoria,
      imagen: datos.imagen || '/img/hero-ceviche.jpg',
      desc: datos.desc || '',
      stock: Number(datos.stock ?? 10),
      stockCritico: Number(datos.stockCritico ?? 5)
    })
  });
}

export async function reponerStockProducto(id, cantidad = 20) {
  return apiRequest(`/api/v1/productos/${id}/reponer`, {
    method: 'PATCH',
    body: JSON.stringify({ cantidad: Number(cantidad) })
  });
}

export async function eliminarProducto(id) {
  return apiRequest(`/api/v1/productos/${id}`, { method: 'DELETE' });
}

// ----------------- CATEGORIAS (/api/v1/categorias) -----------------
export async function getCategorias() {
  return apiRequest('/api/v1/categorias');
}

export async function crearCategoria(nombre, descripcion = '') {
  return apiRequest('/api/v1/categorias', {
    method: 'POST',
    body: JSON.stringify({ nombre, descripcion })
  });
}

export async function eliminarCategoria(id) {
  return apiRequest(`/api/v1/categorias/${id}`, { method: 'DELETE' });
}

// ----------------- BOLETAS / ORDENES (/api/v1/boletas) -----------------
export async function getOrdenes() {
  return apiRequest('/api/v1/boletas');
}

export async function getMisOrdenes() {
  return apiRequest('/api/v1/boletas/mias');
}

export async function getOrdenByCodigo(codigo) {
  return apiRequest(`/api/v1/boletas/codigo/${encodeURIComponent(codigo)}`);
}

export async function crearOrden(ordenData) {
  return apiRequest('/api/v1/boletas', {
    method: 'POST',
    body: JSON.stringify({
      codigo: ordenData.codigo,
      cliente: ordenData.cliente,
      direccion: ordenData.direccion,
      items: ordenData.items.map(i => ({ id: Number(i.id), cantidad: Number(i.cantidad) })),
      estado: ordenData.estado || 'Aprobado'
    })
  });
}

export async function actualizarEstadoOrden(id, estado) {
  return apiRequest(`/api/v1/boletas/${id}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estado })
  });
}

export async function eliminarOrden(id) {
  return apiRequest(`/api/v1/boletas/${id}`, { method: 'DELETE' });
}

// ----------------- USUARIOS (/api/v1/usuarios) -----------------
export async function getUsuarios() {
  return apiRequest('/api/v1/usuarios');
}

export async function actualizarUsuario(id, datos) {
  return apiRequest(`/api/v1/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos)
  });
}

export async function eliminarUsuario(id) {
  return apiRequest(`/api/v1/usuarios/${id}`, { method: 'DELETE' });
}

// ----------------- RESERVAS (/api/v1/reservas) -----------------
export async function getReservas() {
  return apiRequest('/api/v1/reservas');
}

export async function getReservaByCodigo(codigo) {
  return apiRequest(`/api/v1/reservas/codigo/${encodeURIComponent(codigo)}`);
}

export async function crearReserva(reservaData) {
  return apiRequest('/api/v1/reservas', {
    method: 'POST',
    body: JSON.stringify(reservaData)
  });
}

export async function eliminarReserva(id) {
  return apiRequest(`/api/v1/reservas/${id}`, { method: 'DELETE' });
}

export async function cancelarReservaPorCodigo(codigo) {
  return apiRequest(`/api/v1/reservas/codigo/${encodeURIComponent(codigo)}`, { method: 'DELETE' });
}
