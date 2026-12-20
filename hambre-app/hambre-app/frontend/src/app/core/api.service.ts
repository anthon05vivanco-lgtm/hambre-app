import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Estado, Pedido, Producto, Resumen } from './models';

export type DatosProducto = Pick<Producto, 'nombre' | 'descripcion' | 'precio' | 'imagen' | 'categoria'>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  productos() {
    return this.http.get<Producto[]>(`${this.base}/productos`);
  }
  crearProducto(datos: DatosProducto) {
    return this.http.post<{ id: number }>(`${this.base}/productos`, datos);
  }
  actualizarProducto(id: number, datos: DatosProducto) {
    return this.http.put(`${this.base}/productos/${id}`, datos);
  }
  eliminarProducto(id: number) {
    return this.http.delete(`${this.base}/productos/${id}`);
  }
  crearPedido(mesa: number, items: { id: number; cantidad: number }[]) {
    return this.http.post<{ id: number; mesa: number; total: number }>(`${this.base}/pedidos`, { mesa, items });
  }
  pedidos(soloActivos = false, limite = 50) {
    return this.http.get<Pedido[]>(`${this.base}/pedidos`, {
      params: { activos: soloActivos ? '1' : '0', limite }
    });
  }
  cambiarEstado(id: number, estado: Estado) {
    return this.http.put(`${this.base}/pedidos/${id}/estado`, { estado });
  }
  resumen() {
    return this.http.get<Resumen>(`${this.base}/resumen`);
  }
}
