# Taller de LISTAS - Orden en Restaurante

Implementación en **TypeScript** del diagrama de procesos para una orden en un restaurante, aplicando el concepto y manejo de **listas**.

## Estructuras de datos (listas utilizadas)

| Lista | Uso | Operaciones |
|-------|-----|-------------|
| `menu` | Catálogo de platos | Buscar, acceder |
| `orden.items` | Platos del pedido del cliente | Agregar, acceder |
| `ordenesActivas` | Órdenes en proceso (Mozo) | Agregar, eliminar, buscar, modificar |
| `pedidosEnCocina` | Cola para elaborar (Cocina) | Agregar, eliminar, buscar |
| `pedidosEnCaja` | Pedidos registrados (Caja) | Agregar, acceder |
| `itemsParaCuenta` | Ítems para calcular total | Agregar, acceder, organizar |

## Flujo del proceso

1. **Cliente** → Solicitar pedido
2. **Mozo** → Recoger pedido
3. **Caja** → Recibir pedido
4. **Mozo** → Enviar a Cocina
5. **Cocina** → Elaborar pedido
6. **Mozo** → Servir pedido
7. **Cliente** → Solicitar cuenta
8. **Mozo** → Pedir cuenta
9. **Caja** → Calcular total → Generar boleta
10. **Cliente** → Pagar pedido

## Ejecutar

**Interfaz web (HTML):**
```bash
npm install
npm run build
npm run serve
```
Luego abre http://localhost:3000 en el navegador.

**Modo consola (Node.js):**
```bash
npm run dev
```

## Requisitos

- Node.js 16+
- TypeScript 5.x
