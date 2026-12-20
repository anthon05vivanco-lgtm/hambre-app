import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiService, DatosProducto } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { CATEGORIAS, Estado, Pedido, Producto, Resumen, icono, ordenCategoria } from '../../core/models';
import { mensajeError } from '../../core/util';
import { Logo } from '../../shared/logo';

interface FormProducto {
  nombre: string;
  descripcion: string;
  precio: number | null;
  imagen: string;
  categoria: string;
}

const vacio = (): FormProducto => ({ nombre: '', descripcion: '', precio: null, imagen: '', categoria: CATEGORIAS[0] });

@Component({
  selector: 'app-admin',
  imports: [FormsModule, CurrencyPipe, DatePipe, RouterLink, Logo],
  template: `
    <div class="admin">
      <div class="staff-top">
        <app-logo />
        <div class="staff-actions">
          <a class="btn btn-ghost btn-sm on-dark" routerLink="/cocina">Cocina</a>
          <a class="btn btn-ghost btn-sm on-dark" routerLink="/">Ver menú</a>
          <button class="btn btn-sun btn-sm" (click)="salir()">Salir</button>
        </div>
      </div>

      <div class="tabs">
        <button class="chip" [class.on]="tab() === 'resumen'" (click)="tab.set('resumen')">📊 Resumen</button>
        <button class="chip" [class.on]="tab() === 'productos'" (click)="tab.set('productos')">🍽️ Productos</button>
        <button class="chip" [class.on]="tab() === 'pedidos'" (click)="tab.set('pedidos')">🧾 Pedidos</button>
      </div>

      <div class="wrap">
        @switch (tab()) {
          @case ('resumen') {
            @if (resumen(); as r) {
              <div class="stats">
                <div class="stat"><span>Pedidos de hoy</span><b>{{ r.pedidosHoy }}</b></div>
                <div class="stat"><span>Ventas de hoy</span><b>{{ r.ventasHoy | currency: 'USD' }}</b></div>
                <div class="stat"><span>Pedidos en curso</span><b>{{ r.pendientes }}</b></div>
                <div class="stat"><span>Productos en el menú</span><b>{{ r.productos }}</b></div>
              </div>
            } @else {
              <p class="empty">Cargando resumen…</p>
            }
          }

          @case ('productos') {
            <div class="panel">
              <h2>{{ editandoId === null ? 'Nuevo producto' : 'Editar producto' }}</h2>
              <form class="form-grid" (ngSubmit)="guardar()">
                <label class="field">Nombre
                  <input class="input" name="nombre" [(ngModel)]="form.nombre" required />
                </label>
                <label class="field">Categoría
                  <select class="input" name="categoria" [(ngModel)]="form.categoria">
                    @for (c of categorias; track c) {
                      <option [value]="c">{{ c }}</option>
                    }
                  </select>
                </label>
                <label class="field">Precio (USD)
                  <input class="input" name="precio" type="number" step="0.05" min="0" [(ngModel)]="form.precio" required />
                </label>
                <label class="field">Imagen (ruta o dirección web)
                  <input class="input" name="imagen" placeholder="/img/encebollado.jpg" [(ngModel)]="form.imagen" />
                </label>
                <label class="field full">Descripción
                  <textarea class="input" name="descripcion" rows="2" [(ngModel)]="form.descripcion"></textarea>
                </label>
                <div class="staff-actions">
                  <button class="btn btn-primary" type="submit">{{ editandoId === null ? 'Agregar' : 'Guardar cambios' }}</button>
                  @if (editandoId !== null) {
                    <button class="btn btn-ghost" type="button" (click)="nuevo()">Cancelar</button>
                  }
                </div>
              </form>
              @if (mensaje()) {
                <p class="alert" style="margin-top: 1rem">{{ mensaje() }}</p>
              }
            </div>

            <div class="panel scroll">
              <table class="table">
                <thead><tr><th></th><th>Producto</th><th>Categoría</th><th>Precio</th><th></th></tr></thead>
                <tbody>
                  @for (p of productos(); track p.id) {
                    <tr>
                      <td>
                        @if (p.imagen) {
                          <img class="thumb" [src]="p.imagen" [alt]="p.nombre" />
                        } @else {
                          <span class="thumb">{{ icono(p.categoria) }}</span>
                        }
                      </td>
                      <td><b>{{ p.nombre }}</b></td>
                      <td>{{ p.categoria }}</td>
                      <td>{{ p.precio | currency: 'USD' }}</td>
                      <td class="staff-actions">
                        <button class="btn btn-ghost btn-sm" (click)="editar(p)">Editar</button>
                        <button class="btn btn-ghost btn-sm" (click)="eliminar(p)">Eliminar</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          @case ('pedidos') {
            <div class="panel scroll">
              <table class="table">
                <thead><tr><th>N.º</th><th>Mesa</th><th>Detalle</th><th>Total</th><th>Fecha</th><th>Estado</th></tr></thead>
                <tbody>
                  @for (p of pedidos(); track p.id) {
                    <tr>
                      <td><b>#{{ p.id }}</b></td>
                      <td>{{ p.mesa }}</td>
                      <td>{{ detalle(p) }}</td>
                      <td>{{ p.total | currency: 'USD' }}</td>
                      <td>{{ p.fecha | date: 'dd/MM HH:mm' }}</td>
                      <td>
                        <select class="input" [ngModel]="p.estado" (ngModelChange)="cambiar(p, $event)">
                          @for (e of estados; track e) {
                            <option [value]="e">{{ e }}</option>
                          }
                        </select>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6" class="empty">Aún no hay pedidos.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </div>
    </div>
  `
})
export class Admin {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly icono = icono;
  readonly categorias = CATEGORIAS;
  readonly estados: Estado[] = ['Pendiente', 'Preparando', 'Entregado', 'Cancelado'];

  readonly tab = signal<'resumen' | 'productos' | 'pedidos'>('resumen');
  readonly resumen = signal<Resumen | null>(null);
  readonly productos = signal<Producto[]>([]);
  readonly pedidos = signal<Pedido[]>([]);
  readonly mensaje = signal('');

  form: FormProducto = vacio();
  editandoId: number | null = null;

  constructor() {
    this.cargarTodo();
  }

  cargarTodo() {
    this.api.resumen().subscribe({ next: (r) => this.resumen.set(r) });
    this.cargarProductos();
    this.cargarPedidos();
  }

  cargarProductos() {
    this.api.productos().subscribe({
      next: (lista) =>
        this.productos.set([...lista].sort((a, b) => ordenCategoria(a.categoria) - ordenCategoria(b.categoria))),
      error: (e) => this.mensaje.set(mensajeError(e, 'No se pudieron cargar los productos.'))
    });
  }

  cargarPedidos() {
    this.api.pedidos(false, 50).subscribe({ next: (ps) => this.pedidos.set(ps) });
  }

  nuevo() {
    this.form = vacio();
    this.editandoId = null;
  }

  editar(p: Producto) {
    this.form = {
      nombre: p.nombre,
      descripcion: p.descripcion ?? '',
      precio: p.precio,
      imagen: p.imagen ?? '',
      categoria: p.categoria
    };
    this.editandoId = p.id;
    this.mensaje.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  guardar() {
    const f = this.form;
    if (!f.nombre.trim() || f.precio === null || f.precio < 0) {
      this.mensaje.set('Completa el nombre y un precio válido.');
      return;
    }
    const datos: DatosProducto = {
      nombre: f.nombre.trim(),
      descripcion: f.descripcion.trim() || null,
      precio: Number(f.precio),
      imagen: f.imagen.trim() || null,
      categoria: f.categoria
    };
    const creando = this.editandoId === null;
    const peticion: Observable<unknown> = creando
      ? this.api.crearProducto(datos)
      : this.api.actualizarProducto(this.editandoId as number, datos);
    peticion.subscribe({
      next: () => {
        this.mensaje.set(creando ? 'Producto agregado ✅' : 'Cambios guardados ✅');
        this.nuevo();
        this.cargarProductos();
        this.api.resumen().subscribe({ next: (r) => this.resumen.set(r) });
      },
      error: (e) => this.mensaje.set(mensajeError(e, 'No se pudo guardar el producto.'))
    });
  }

  eliminar(p: Producto) {
    if (!confirm(`¿Eliminar "${p.nombre}" del menú?`)) return;
    this.api.eliminarProducto(p.id).subscribe({
      next: () => {
        this.mensaje.set('Producto eliminado');
        this.cargarProductos();
      },
      error: (e) => this.mensaje.set(mensajeError(e, 'No se pudo eliminar el producto.'))
    });
  }

  cambiar(p: Pedido, estado: Estado) {
    this.api.cambiarEstado(p.id, estado).subscribe({
      next: () => {
        this.cargarPedidos();
        this.api.resumen().subscribe({ next: (r) => this.resumen.set(r) });
      }
    });
  }

  detalle(p: Pedido): string {
    return p.items.map((i) => `${i.cantidad}× ${i.nombre}`).join(', ');
  }

  salir() {
    this.auth.salir();
    this.router.navigate(['/ingresar']);
  }
}
