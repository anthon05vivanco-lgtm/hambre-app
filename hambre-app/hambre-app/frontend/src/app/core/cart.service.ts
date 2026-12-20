import { Injectable, computed, signal } from '@angular/core';
import { Producto } from './models';

export interface LineaCarrito {
  producto: Producto;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lineas = signal<LineaCarrito[]>([]);
  readonly cantidad = computed(() => this.lineas().reduce((a, l) => a + l.cantidad, 0));
  readonly total = computed(() => this.lineas().reduce((a, l) => a + l.cantidad * l.producto.precio, 0));

  agregar(producto: Producto) {
    this.lineas.update((ls) => {
      const i = ls.findIndex((l) => l.producto.id === producto.id);
      if (i === -1) return [...ls, { producto, cantidad: 1 }];
      return ls.map((l, j) => (j === i ? { ...l, cantidad: Math.min(l.cantidad + 1, 20) } : l));
    });
  }

  quitar(id: number) {
    this.lineas.update((ls) =>
      ls.flatMap((l) => (l.producto.id !== id ? [l] : l.cantidad > 1 ? [{ ...l, cantidad: l.cantidad - 1 }] : []))
    );
  }

  vaciar() {
    this.lineas.set([]);
  }
}
