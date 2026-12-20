import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CartService } from '../../core/cart.service';
import { MAX_MESAS, Producto, icono, ordenCategoria } from '../../core/models';
import { mensajeError } from '../../core/util';
import { Logo } from '../../shared/logo';

@Component({
  selector: 'app-inicio',
  imports: [FormsModule, CurrencyPipe, RouterLink, Logo],
  template: `
    <header class="top">
      <div class="container">
        <a routerLink="/" aria-label="HAMBRE, inicio"><app-logo /></a>
        <nav class="nav">
          <a class="nav-link" routerLink="/" fragment="menu">Menú</a>
          <a class="nav-link" routerLink="/" fragment="nosotros">Nosotros</a>
          <button class="btn btn-primary" (click)="carritoAbierto.set(true)">
            🛒 Mi pedido <span class="count">{{ cart.cantidad() }}</span>
          </button>
        </nav>
      </div>
    </header>

    <section class="hero">
      <div class="container">
        <div>
          <span class="eyebrow">COMIDA ECUATORIANA</span>
          <h1>Sabor de casa, <em>directo a tu mesa</em></h1>
          <p>
            Desayunos, almuerzos y platos fuertes preparados con ingredientes frescos y recetas de siempre.
            Escanea el código QR de tu mesa, elige tus platos y nosotros los llevamos.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" routerLink="/" fragment="menu">Ver el menú</a>
            <button class="btn btn-ghost" (click)="carritoAbierto.set(true)">Mi pedido</button>
          </div>
          <div class="hero-stats">
            <div><b>Desde $1</b><span>nuestras empanadas</span></div>
            <div><b>$3</b><span>almuerzo del día</span></div>
            <div><b>QR</b><span>pide desde tu mesa</span></div>
          </div>
        </div>
        <img class="hero-img" src="/img/seco-de-pollo.jpg" alt="Seco de pollo, plato típico de HAMBRE" />
      </div>
    </section>

    <section class="section container" id="menu">
      <div class="section-head">
        <div>
          <span class="eyebrow">NUESTRA CARTA</span>
          <h2>Elige tus favoritos</h2>
        </div>
        <input class="search" type="search" placeholder="Buscar un plato…"
               [ngModel]="busqueda()" (ngModelChange)="busqueda.set($event)" />
      </div>

      <div class="chips">
        @for (c of categorias(); track c) {
          <button class="chip" [class.on]="c === categoria()" (click)="categoria.set(c)">{{ c }}</button>
        }
      </div>

      @if (cargando()) {
        <p class="empty">Cargando el menú…</p>
      } @else if (errorCarga()) {
        <p class="empty">{{ errorCarga() }} <button class="btn btn-ghost btn-sm" (click)="cargar()">Reintentar</button></p>
      } @else {
        <div class="grid">
          @for (p of visibles(); track p.id) {
            <article class="dish">
              <div class="dish-media">
                @if (p.imagen) {
                  <img [src]="p.imagen" [alt]="p.nombre" loading="lazy" />
                } @else {
                  <span>{{ icono(p.categoria) }}</span>
                }
              </div>
              <div class="dish-body">
                <span class="dish-cat">{{ p.categoria }}</span>
                <h3>{{ p.nombre }}</h3>
                <p>{{ p.descripcion }}</p>
                <div class="dish-foot">
                  <span class="price">{{ p.precio | currency: 'USD' }}</span>
                  <button class="btn btn-primary btn-sm" (click)="cart.agregar(p)">+ Agregar</button>
                </div>
              </div>
            </article>
          } @empty {
            <p class="empty">No encontramos platos con ese filtro.</p>
          }
        </div>
      }
    </section>

    <section class="section container" id="nosotros">
      <div class="section-head">
        <div>
          <span class="eyebrow">NOSOTROS</span>
          <h2>Por qué elegir HAMBRE</h2>
        </div>
      </div>
      <div class="grid">
        <div class="feat"><div class="ico">🍲</div><h3>Cocina tradicional</h3><p>Recetas ecuatorianas de siempre, hechas con cariño todos los días.</p></div>
        <div class="feat"><div class="ico">🌽</div><h3>Ingredientes locales</h3><p>Compramos a proveedores de la zona para cuidar la frescura y la economía local.</p></div>
        <div class="feat"><div class="ico">📱</div><h3>Pide sin esperar</h3><p>Con el QR de tu mesa tu pedido llega directo a la cocina.</p></div>
      </div>
    </section>

    <footer class="foot">
      <div class="container">
        <app-logo />
        <span>Comida ecuatoriana · © 2026 HAMBRE</span>
        <a routerLink="/ingresar">Acceso del personal</a>
      </div>
    </footer>

    @if (carritoAbierto()) {
      <div class="overlay" (click)="carritoAbierto.set(false)"></div>
      <aside class="drawer" role="dialog" aria-label="Mi pedido">
        <div class="drawer-head">
          <h2>Mi pedido</h2>
          <button class="btn btn-ghost btn-sm" (click)="carritoAbierto.set(false)" aria-label="Cerrar">✕</button>
        </div>
        <div class="drawer-body">
          @for (l of cart.lineas(); track l.producto.id) {
            <div class="line">
              <div class="line-info">
                <b>{{ l.producto.nombre }}</b>
                <span>{{ l.producto.precio | currency: 'USD' }} c/u</span>
              </div>
              <div class="qty">
                <button (click)="cart.quitar(l.producto.id)" aria-label="Quitar uno">−</button>
                <b>{{ l.cantidad }}</b>
                <button (click)="cart.agregar(l.producto)" aria-label="Agregar uno">+</button>
              </div>
            </div>
          } @empty {
            <p class="empty">Aún no agregas platos.<br />Elige algo del menú 🍽️</p>
          }
        </div>
        @if (cart.lineas().length) {
          <div class="drawer-foot">
            <label class="field">
              Número de mesa
              <input class="input" type="number" min="1" [attr.max]="maxMesas" placeholder="Ej. 5"
                     [ngModel]="mesa()" (ngModelChange)="mesa.set($event)" />
            </label>
            @if (aviso()) {
              <div class="alert">{{ aviso() }}</div>
            }
            <div class="total-row"><span>Total</span><span>{{ cart.total() | currency: 'USD' }}</span></div>
            <button class="btn btn-primary" [disabled]="enviando()" (click)="enviar()">
              {{ enviando() ? 'Enviando…' : 'Enviar pedido a cocina' }}
            </button>
            <button class="btn btn-ghost btn-sm" (click)="cart.vaciar()">Vaciar pedido</button>
          </div>
        }
      </aside>
    }

    @if (confirmado(); as c) {
      <div class="modal">
        <div class="overlay" (click)="confirmado.set(null)"></div>
        <div class="modal-card">
          <div class="big">✅</div>
          <h2>¡Pedido enviado!</h2>
          <p>Pedido #{{ c.id }} para la mesa {{ c.mesa }}.<br />Total: <b>{{ c.total | currency: 'USD' }}</b></p>
          <p>Ya llegó a cocina. ¡Gracias por elegir HAMBRE!</p>
          <button class="btn btn-primary" (click)="confirmado.set(null)">Seguir viendo el menú</button>
        </div>
      </div>
    }
  `
})
export class Inicio {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  readonly cart = inject(CartService);
  readonly icono = icono;
  readonly maxMesas = MAX_MESAS;

  readonly productos = signal<Producto[]>([]);
  readonly cargando = signal(true);
  readonly errorCarga = signal('');
  readonly categoria = signal('Todos');
  readonly busqueda = signal('');
  readonly carritoAbierto = signal(false);
  readonly mesa = signal<number | null>(null);
  readonly enviando = signal(false);
  readonly aviso = signal('');
  readonly confirmado = signal<{ id: number; mesa: number; total: number } | null>(null);

  readonly categorias = computed(() => {
    const unicas = Array.from(new Set(this.productos().map((p) => p.categoria)));
    return ['Todos', ...unicas.sort((a, b) => ordenCategoria(a) - ordenCategoria(b))];
  });

  readonly visibles = computed(() => {
    const cat = this.categoria();
    const q = this.busqueda().trim().toLowerCase();
    return this.productos().filter(
      (p) => (cat === 'Todos' || p.categoria === cat) && (!q || `${p.nombre} ${p.descripcion ?? ''}`.toLowerCase().includes(q))
    );
  });

  constructor() {
    // El QR de cada mesa puede traer la mesa en la dirección: /?mesa=5
    const m = Number(this.route.snapshot.queryParamMap.get('mesa'));
    if (Number.isInteger(m) && m >= 1 && m <= MAX_MESAS) this.mesa.set(m);
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.api.productos().subscribe({
      next: (lista) => {
        this.productos.set([...lista].sort((a, b) => ordenCategoria(a.categoria) - ordenCategoria(b.categoria)));
        this.cargando.set(false);
      },
      error: (e) => {
        this.errorCarga.set(mensajeError(e, 'No se pudo cargar el menú.'));
        this.cargando.set(false);
      }
    });
  }

  enviar() {
    const mesa = Number(this.mesa());
    if (!Number.isInteger(mesa) || mesa < 1 || mesa > MAX_MESAS) {
      this.aviso.set(`Escribe un número de mesa entre 1 y ${MAX_MESAS}.`);
      return;
    }
    this.aviso.set('');
    this.enviando.set(true);
    const items = this.cart.lineas().map((l) => ({ id: l.producto.id, cantidad: l.cantidad }));
    this.api.crearPedido(mesa, items).subscribe({
      next: (r) => {
        this.cart.vaciar();
        this.carritoAbierto.set(false);
        this.enviando.set(false);
        this.confirmado.set(r);
      },
      error: (e) => {
        this.aviso.set(mensajeError(e, 'No se pudo enviar el pedido. Intenta de nuevo.'));
        this.enviando.set(false);
      }
    });
  }
}
