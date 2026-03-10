/**
 * Taller de LISTAS aplicado al caso de estudio:
 * Diagrama de procesos para una orden en un restaurante
 * 
 * Implementa el flujo: Cliente → Mozo → Cocina → Caja
 * Utilizando operaciones de listas (agregar, eliminar, buscar, modificar, acceder, organizar)
 */

// ============ TIPOS Y MODELOS ============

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
  items: ItemPedido[];      // LISTA: platos solicitados
  estado: EstadoOrden;
  mesa: number;
  fechaCreacion: Date;
}

// ============ MENÚ (Lista de platos disponibles) ============

const menu: Plato[] = [
  { id: 1, nombre: 'Hamburguesa', precio: 12.50 },
  { id: 2, nombre: 'Pizza', precio: 15.00 },
  { id: 3, nombre: 'Ensalada', precio: 8.00 },
  { id: 4, nombre: 'Sopa', precio: 6.50 },
  { id: 5, nombre: 'Refresco', precio: 2.50 },
];

// ============ LISTAS DEL SISTEMA (según diagrama de procesos) ============

// Lista de órdenes activas (Mozo - Recoger pedido)
const ordenesActivas: Orden[] = [];

// Lista de pedidos en cocina (Cocina - Elaborar pedido)
const pedidosEnCocina: Orden[] = [];

// Lista de pedidos registrados en caja (Caja - Recibir pedido)
const pedidosEnCaja: Orden[] = [];

// Lista de ítems para calcular total (Caja - Calcular total)
const itemsParaCuenta: ItemPedido[] = [];

let contadorOrdenes = 1;

// ============ OPERACIONES CON LISTAS ============

// Buscar plato en menú por ID
function buscarPlatoPorId(id: number): Plato | undefined {
  return menu.find(p => p.id === id);
}

// Buscar orden por ID
function buscarOrden(id: number, lista: Orden[]): Orden | undefined {
  return lista.find(o => o.id === id);
}

// Buscar índice de orden en lista
function buscarIndiceOrden(id: number, lista: Orden[]): number {
  return lista.findIndex(o => o.id === id);
}

// Agregar a lista (push)
function agregarALista<T>(lista: T[], elemento: T): void {
  lista.push(elemento);
}

// Eliminar de lista por índice
function eliminarDeLista<T>(lista: T[], indice: number): T | undefined {
  if (indice >= 0 && indice < lista.length) {
    return lista.splice(indice, 1)[0];
  }
  return undefined;
}

// Modificar elemento en lista
function modificarEnLista<T>(lista: T[], indice: number, modificador: (item: T) => T): void {
  if (indice >= 0 && indice < lista.length) {
    lista[indice] = modificador(lista[indice]);
  }
}

// Acceder a elemento por índice
function accederElemento<T>(lista: T[], indice: number): T | undefined {
  return lista[indice];
}

// Organizar lista (ordenar por fecha)
function organizarOrdenesPorFecha(lista: Orden[]): void {
  lista.sort((a, b) => a.fechaCreacion.getTime() - b.fechaCreacion.getTime());
}

// ============ FLUJO: CLIENTE - Solicitar pedido ============

function solicitarPedido(mesa: number, items: { platoId: number; cantidad: number; notas?: string }[]): Orden {
  const ordenItems: ItemPedido[] = [];
  
  for (const item of items) {
    const plato = buscarPlatoPorId(item.platoId);
    if (plato) {
      ordenItems.push({ plato, cantidad: item.cantidad, notas: item.notas });
    }
  }

  const orden: Orden = {
    id: contadorOrdenes++,
    items: ordenItems,
    estado: 'recibida',
    mesa,
    fechaCreacion: new Date()
  };

  return orden;
}

// ============ FLUJO: MOZO - Recoger pedido ============

function recogerPedido(orden: Orden): void {
  agregarALista(ordenesActivas, orden);
  console.log(`[Mozo] Pedido #${orden.id} recogido - Mesa ${orden.mesa}`);
}

// ============ FLUJO: MOZO → COCINA - Enviar a elaborar ============

function enviarACocina(ordenId: number): void {
  const indice = buscarIndiceOrden(ordenId, ordenesActivas);
  if (indice >= 0) {
    const orden = eliminarDeLista(ordenesActivas, indice);
    if (orden) {
      orden.estado = 'en_cocina';
      agregarALista(pedidosEnCocina, orden);
      console.log(`[Mozo→Cocina] Orden #${ordenId} enviada a elaborar`);
    }
  }
}

// ============ FLUJO: COCINA - Elaborar pedido ============

function elaborarPedido(ordenId: number): void {
  const indice = buscarIndiceOrden(ordenId, pedidosEnCocina);
  if (indice >= 0) {
    const orden = eliminarDeLista(pedidosEnCocina, indice);
    if (orden) {
      orden.estado = 'elaborada';
      agregarALista(ordenesActivas, orden);  // Vuelve al mozo para servir
      console.log(`[Cocina] Orden #${ordenId} elaborada`);
    }
  }
}

// ============ FLUJO: MOZO - Servir pedido ============

function servirPedido(ordenId: number): void {
  const orden = buscarOrden(ordenId, ordenesActivas);
  if (orden) {
    orden.estado = 'servida';
    console.log(`[Mozo] Orden #${ordenId} servida a la mesa`);
  }
}

// ============ FLUJO: CAJA - Recibir pedido (cuando mozo toma orden) ============

function cajaRecibirPedido(orden: Orden): void {
  agregarALista(pedidosEnCaja, orden);
  console.log(`[Caja] Pedido #${orden.id} recibido para registro`);
}

// ============ FLUJO: CLIENTE - Solicitar cuenta / MOZO - Pedir cuenta ============

function pedirCuenta(ordenId: number): number | undefined {
  const orden = buscarOrden(ordenId, ordenesActivas);
  if (orden) {
    // Caja: Calcular total - agregar items a la lista de cuenta
    for (const item of orden.items) {
      agregarALista(itemsParaCuenta, item);
    }
    orden.estado = 'cobrada';
    const total = calcularTotal();
    console.log(`[Mozo→Caja] Cuenta solicitada para orden #${ordenId} - Total: $${total.toFixed(2)}`);
    return total;
  }
  return undefined;
}

// ============ FLUJO: CAJA - Calcular total ============

function calcularTotal(): number {
  let total = 0;
  for (let i = 0; i < itemsParaCuenta.length; i++) {
    const item = accederElemento(itemsParaCuenta, i);
    if (item) {
      total += item.plato.precio * item.cantidad;
    }
  }
  return total;
}

// ============ FLUJO: CAJA - Generar Boleta ============

interface LineaBoleta {
  plato: string;
  cantidad: number;
  precioUnit: number;
  subtotal: number;
}

function generarBoleta(): LineaBoleta[] {
  const boleta: LineaBoleta[] = [];
  for (const item of itemsParaCuenta) {
    boleta.push({
      plato: item.plato.nombre,
      cantidad: item.cantidad,
      precioUnit: item.plato.precio,
      subtotal: item.plato.precio * item.cantidad
    });
  }
  return boleta;
}

// ============ FLUJO: CLIENTE - Pagar pedido ============

function pagarPedido(): void {
  const boleta = generarBoleta();
  const total = calcularTotal();
  
  console.log('\n========== BOLETA ==========');
  for (const linea of boleta) {
    console.log(`${linea.plato} x${linea.cantidad} - $${linea.subtotal.toFixed(2)}`);
  }
  console.log('-----------------------------');
  console.log(`TOTAL: $${total.toFixed(2)}`);
  console.log('=============================\n');
  
  // Vaciar lista de items para cuenta después de pagar
  itemsParaCuenta.length = 0;
  console.log('[Cliente] Pago realizado. Proceso finalizado.');
}

// ============ SIMULACIÓN COMPLETA DEL FLUJO ============

function ejecutarFlujoRestaurante(): void {
  console.log('========================================');
  console.log('  PROCESO DE ORDEN EN RESTAURANTE');
  console.log('  (Diagrama de procesos - LISTAS)');
  console.log('========================================\n');

  // CLIENTE: Solicitar pedido
  const orden = solicitarPedido(3, [
    { platoId: 1, cantidad: 2, notas: 'Sin cebolla' },
    { platoId: 5, cantidad: 2 }
  ]);

  // MOZO: Recoger pedido
  recogerPedido(orden);

  // CAJA: Recibir pedido (paralelo al mozo)
  cajaRecibirPedido(orden);

  // MOZO → COCINA: Enviar a elaborar
  enviarACocina(orden.id);

  // COCINA: Elaborar pedido
  elaborarPedido(orden.id);

  // MOZO: Servir pedido
  servirPedido(orden.id);

  // CLIENTE: Solicitar cuenta | MOZO: Pedir cuenta
  pedirCuenta(orden.id);

  // CLIENTE: Pagar pedido (incluye boleta)
  pagarPedido();

  console.log('Estado de listas al final:');
  console.log('- Ordenes activas:', ordenesActivas.length);
  console.log('- Pedidos en cocina:', pedidosEnCocina.length);
  console.log('- Pedidos en caja:', pedidosEnCaja.length);
  console.log('- Items para cuenta:', itemsParaCuenta.length);
}

// Ejecutar
ejecutarFlujoRestaurante();
