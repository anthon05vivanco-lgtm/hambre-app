export type Estado = 'Pendiente' | 'Preparando' | 'Entregado' | 'Cancelado';

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  imagen: string | null;
  categoria: string;
}

export interface ItemPedido {
  nombre: string;
  cantidad: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  mesa: number;
  total: number;
  estado: Estado;
  fecha: string;
  items: ItemPedido[];
}

export interface Resumen {
  pedidosHoy: number;
  ventasHoy: number;
  pendientes: number;
  productos: number;
}

// Debe coincidir con MAX_MESAS del archivo .env del backend
export const MAX_MESAS = 20;

export const CATEGORIAS = ['Desayunos', 'Almuerzos', 'Platos fuertes', 'Snacks', 'Bebidas'];

const ICONOS: Record<string, string> = {
  Desayunos: '🍳',
  Almuerzos: '🍲',
  'Platos fuertes': '🍗',
  Snacks: '🥟',
  Bebidas: '🥤'
};

export function icono(categoria: string): string {
  return ICONOS[categoria] ?? '🍽️';
}

export function ordenCategoria(categoria: string): number {
  const i = CATEGORIAS.indexOf(categoria);
  return i === -1 ? CATEGORIAS.length : i;
}
