/**
 * Interfaz HTML - Taller de LISTAS
 * Proceso de orden en restaurante (Cliente → Mozo → Cocina → Caja)
 */

interface Plato {
  id: number;
  nombre: string;
  precio: number;
}

interface ItemPedido {
  plato: Plato;
  cantidad: number;
  notas?: string;
}

type EstadoOrden = 'recibida' | 'en_cocina' | 'elaborada' | 'servida' | 'cobrada';

interface Orden {
  id: number;
  items: ItemPedido[];
  estado: EstadoOrden;
  mesa: number;
  fechaCreacion: Date;
}

const menu: Plato[] = [
  { id: 1, nombre: 'Hamburguesa', precio: 12.50 },
  { id: 2, nombre: 'Pizza', precio: 15.00 },
  { id: 3, nombre: 'Ensalada', precio: 8.00 },
  { id: 4, nombre: 'Sopa', precio: 6.50 },
  { id: 5, nombre: 'Refresco', precio: 2.50 },
];

const ordenesActivas: Orden[] = [];
const pedidosEnCocina: Orden[] = [];
const pedidosEnCaja: Orden[] = [];
const itemsParaCuenta: ItemPedido[] = [];
let contadorOrdenes = 1;

function buscarPlatoPorId(id: number): Plato | undefined {
  return menu.find(p => p.id === id);
}

function buscarOrden(id: number, lista: Orden[]): Orden | undefined {
  return lista.find(o => o.id === id);
}

function buscarIndiceOrden(id: number, lista: Orden[]): number {
  return lista.findIndex(o => o.id === id);
}

function agregarALista<T>(lista: T[], elemento: T): void {
  lista.push(elemento);
}

function eliminarDeLista<T>(lista: T[], indice: number): T | undefined {
  if (indice >= 0 && indice < lista.length) {
    return lista.splice(indice, 1)[0];
  }
  return undefined;
}

function accederElemento<T>(lista: T[], indice: number): T | undefined {
  return lista[indice];
}

// Flujo del proceso
function solicitarPedido(mesa: number, items: { plato: Plato; cantidad: number; notas?: string }[]): Orden {
  const ordenItems: ItemPedido[] = items.map(i => ({ plato: i.plato, cantidad: i.cantidad, notas: i.notas }));
  const orden: Orden = {
    id: contadorOrdenes++,
    items: ordenItems,
    estado: 'recibida',
    mesa,
    fechaCreacion: new Date()
  };
  return orden;
}

function recogerPedido(orden: Orden): void {
  agregarALista(ordenesActivas, orden);
}

function enviarACocina(ordenId: number): void {
  const indice = buscarIndiceOrden(ordenId, ordenesActivas);
  if (indice >= 0) {
    const orden = eliminarDeLista(ordenesActivas, indice);
    if (orden) {
      orden.estado = 'en_cocina';
      agregarALista(pedidosEnCocina, orden);
    }
  }
}

function elaborarPedido(ordenId: number): void {
  const indice = buscarIndiceOrden(ordenId, pedidosEnCocina);
  if (indice >= 0) {
    const orden = eliminarDeLista(pedidosEnCocina, indice);
    if (orden) {
      orden.estado = 'elaborada';
      agregarALista(ordenesActivas, orden);
    }
  }
}

function servirPedido(ordenId: number): void {
  const orden = buscarOrden(ordenId, ordenesActivas);
  if (orden) orden.estado = 'servida';
}

function cajaRecibirPedido(orden: Orden): void {
  agregarALista(pedidosEnCaja, orden);
}

let ordenPendientePago: Orden | null = null;

function pedirCuenta(ordenId: number): number | undefined {
  const orden = buscarOrden(ordenId, ordenesActivas);
  if (orden && orden.estado === 'servida') {
    itemsParaCuenta.length = 0;
    for (const item of orden.items) {
      agregarALista(itemsParaCuenta, item);
    }
    orden.estado = 'cobrada';
    ordenPendientePago = orden;
    return calcularTotal();
  }
  return undefined;
}

function calcularTotal(): number {
  let total = 0;
  for (let i = 0; i < itemsParaCuenta.length; i++) {
    const item = accederElemento(itemsParaCuenta, i);
    if (item) total += item.plato.precio * item.cantidad;
  }
  return total;
}

function pagarPedido(): void {
  itemsParaCuenta.length = 0;
  ordenPendientePago = null;
}

// Carrito temporal (antes de solicitar)
const carrito: { plato: Plato; cantidad: number }[] = [];

function agregarAlCarrito(plato: Plato): void {
  const existente = carrito.find(c => c.plato.id === plato.id);
  if (existente) existente.cantidad++;
  else agregarALista(carrito, { plato, cantidad: 1 });
}

function quitarDelCarrito(index: number): void {
  eliminarDeLista(carrito, index);
}

// UI
function log(msg: string): void {
  const el = document.getElementById('log');
  if (!el) return;
  const time = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `<span class="time">[${time}]</span> ${msg}`;
  el.insertBefore(entry, el.firstChild);
}

function renderMenu(): void {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  grid.innerHTML = menu.map(p =>
    `<div class="menu-item" data-id="${p.id}">
      <div class="name">${p.nombre}</div>
      <div class="price">$${p.precio.toFixed(2)}</div>
    </div>`
  ).join('');
  grid.querySelectorAll('.menu-item').forEach(el => {
    el.addEventListener('click', () => {
      const plato = buscarPlatoPorId(Number((el as HTMLElement).dataset.id));
      if (plato) {
        agregarAlCarrito(plato);
        renderCarrito();
        log(`[Cliente] Agregado al carrito: ${plato.nombre}`);
      }
    });
  });
}

function renderCarrito(): void {
  const container = document.getElementById('carrito');
  const empty = document.getElementById('carritoEmpty');
  if (!container || !empty) return;
  if (carrito.length === 0) {
    container.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    container.innerHTML = carrito.map((c, i) =>
      `<div class="carrito-item">
        <span>${c.plato.nombre} x${c.cantidad} — $${(c.plato.precio * c.cantidad).toFixed(2)}</span>
        <span class="remove" data-idx="${i}">✕ quitar</span>
      </div>`
    ).join('');
    container.querySelectorAll('.remove').forEach(el => {
      el.addEventListener('click', () => {
        quitarDelCarrito(Number((el as HTMLElement).dataset.idx));
        renderCarrito();
      });
    });
  }
}

function estadoClass(estado: EstadoOrden): string {
  return estado.replace('_', '-');
}

function renderOrdenesActivas(): void {
  const el = document.getElementById('ordenesActivas');
  if (!el) return;
  const activas = [...ordenesActivas].filter(o => o.estado !== 'cobrada');
  if (activas.length === 0) {
    el.innerHTML = '<p class="empty-state">No hay órdenes activas</p>';
    return;
  }
  el.innerHTML = activas.map(o => {
    const items = o.items.map(i => `${i.plato.nombre} x${i.cantidad}`).join(', ');
    let acciones = '';
    if (o.estado === 'recibida') {
      acciones = `<button class="btn btn-secondary btn-sm btn-enviar" data-id="${o.id}">Enviar a cocina</button>`;
    } else if (o.estado === 'elaborada') {
      acciones = `<button class="btn btn-primary btn-sm btn-servir" data-id="${o.id}">Servir pedido</button>`;
    } else if (o.estado === 'servida') {
      acciones = `<button class="btn btn-primary btn-sm btn-cuenta" data-id="${o.id}">Pedir cuenta</button>`;
    }
    return `<div class="orden-item">
      <div class="orden-info">
        <span class="orden-id">#${o.id}</span> — Mesa ${o.mesa}
        <div class="orden-mesa">${items}</div>
      </div>
      <span class="orden-estado estado-${estadoClass(o.estado)}">${o.estado.replace('_', ' ')}</span>
      <div class="orden-actions">${acciones}</div>
    </div>`;
  }).join('');
  el.querySelectorAll('.btn-enviar').forEach(b => {
    b.addEventListener('click', () => {
      const id = Number((b as HTMLElement).dataset.id);
      enviarACocina(id);
      log(`[Mozo→Cocina] Orden #${id} enviada a elaborar`);
      renderAll();
    });
  });
  el.querySelectorAll('.btn-servir').forEach(b => {
    b.addEventListener('click', () => {
      const id = Number((b as HTMLElement).dataset.id);
      servirPedido(id);
      log(`[Mozo] Orden #${id} servida`);
      renderAll();
    });
  });
  el.querySelectorAll('.btn-cuenta').forEach(b => {
    b.addEventListener('click', () => {
      const id = Number((b as HTMLElement).dataset.id);
      const total = pedirCuenta(id);
      if (total !== undefined) {
        log(`[Mozo→Caja] Cuenta orden #${id} - Total: $${total.toFixed(2)}`);
      }
      renderAll();
    });
  });
}

function renderPedidosCocina(): void {
  const el = document.getElementById('pedidosCocina');
  if (!el) return;
  if (pedidosEnCocina.length === 0) {
    el.innerHTML = '<p class="empty-state">No hay pedidos en cocina</p>';
    return;
  }
  el.innerHTML = pedidosEnCocina.map(o => {
    const items = o.items.map(i => `${i.plato.nombre} x${i.cantidad}`).join(', ');
    return `<div class="orden-item">
      <div class="orden-info">
        <span class="orden-id">#${o.id}</span> — Mesa ${o.mesa}
        <div class="orden-mesa">${items}</div>
      </div>
      <button class="btn btn-primary btn-sm btn-elaborar" data-id="${o.id}">Elaborar</button>
    </div>`;
  }).join('');
  el.querySelectorAll('.btn-elaborar').forEach(b => {
    b.addEventListener('click', () => {
      const id = Number((b as HTMLElement).dataset.id);
      elaborarPedido(id);
      log(`[Cocina] Orden #${id} elaborada`);
      renderAll();
    });
  });
}

function renderCaja(): void {
  const el = document.getElementById('cajaPanel');
  if (!el) return;
  if (ordenPendientePago && itemsParaCuenta.length > 0) {
    const total = calcularTotal();
    el.innerHTML = `
      <div class="boleta">
        <strong>Orden #${ordenPendientePago.id} - Mesa ${ordenPendientePago.mesa}</strong>
        ${itemsParaCuenta.map(i =>
          `<div class="boleta-linea">
            <span>${i.plato.nombre} x${i.cantidad}</span>
            <span>$${(i.plato.precio * i.cantidad).toFixed(2)}</span>
          </div>`
        ).join('')}
        <div class="boleta-linea boleta-total">
          <span>TOTAL</span>
          <span>$${total.toFixed(2)}</span>
        </div>
        <button class="btn btn-primary" id="btnPagar" style="margin-top: 1rem;">Pagar</button>
      </div>
    `;
    document.getElementById('btnPagar')?.addEventListener('click', () => {
      pagarPedido();
      log('[Cliente] Pago realizado. Proceso finalizado.');
      renderAll();
    });
  } else {
    el.innerHTML = '<p class="empty-state">Solicite la cuenta desde una orden servida</p>';
  }
}

function renderAll(): void {
  renderOrdenesActivas();
  renderPedidosCocina();
  renderCaja();
}

document.addEventListener('DOMContentLoaded', () => {
  renderMenu();
  renderCarrito();
  renderAll();

  const inputMesa = document.getElementById('inputMesa') as HTMLInputElement;
  document.getElementById('btnSolicitar')?.addEventListener('click', () => {
    if (carrito.length === 0) {
      log('[Cliente] El carrito está vacío');
      return;
    }
    const mesa = Number(inputMesa?.value || 1);
    const items = carrito.map(c => ({ plato: c.plato, cantidad: c.cantidad }));
    const orden = solicitarPedido(mesa, items);
    recogerPedido(orden);
    cajaRecibirPedido(orden);
    carrito.length = 0;
    renderCarrito();
    log(`[Cliente] Pedido solicitado - Mesa ${mesa}`);
    log(`[Mozo] Pedido #${orden.id} recogido - [Caja] Recibido`);
    renderAll();
  });
});
