import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Estado, Pedido } from '../../core/models';
import { RealtimeService } from '../../core/realtime.service';
import { Logo } from '../../shared/logo';

@Component({
  selector: 'app-cocina',
  imports: [RouterLink, Logo],
  template: `
    <div class="staff">
      <div class="staff-top">
        <app-logo />
        <div class="staff-actions">
          <span class="live"><i [class.on]="conectado()"></i>{{ conectado() ? 'En vivo' : 'Sin conexión' }}</span>
          <a class="btn btn-ghost btn-sm on-dark" routerLink="/admin">Administración</a>
          <button class="btn btn-sun btn-sm" (click)="salir()">Salir</button>
        </div>
      </div>

      <div class="board">
        <section class="col">
          <h2>Pendientes <span>{{ pendientes().length }}</span></h2>
          @for (p of pendientes(); track p.id) {
            <article class="ticket" [class.urgente]="minutos(p) >= 15">
              <div class="ticket-head">
                <b>Mesa {{ p.mesa }}</b>
                <span class="mins">#{{ p.id }} · hace {{ minutos(p) }} min</span>
              </div>
              <ul>
                @for (i of p.items; track $index) {
                  <li><span>{{ i.nombre }}</span><b>× {{ i.cantidad }}</b></li>
                }
              </ul>
              <button class="btn btn-sun btn-block" (click)="mover(p, 'Preparando')">👨‍🍳 Empezar a preparar</button>
            </article>
          } @empty {
            <p class="empty">Sin pedidos pendientes 🎉</p>
          }
        </section>

        <section class="col">
          <h2>En preparación <span>{{ preparando().length }}</span></h2>
          @for (p of preparando(); track p.id) {
            <article class="ticket prep">
              <div class="ticket-head">
                <b>Mesa {{ p.mesa }}</b>
                <span class="mins">#{{ p.id }} · hace {{ minutos(p) }} min</span>
              </div>
              <ul>
                @for (i of p.items; track $index) {
                  <li><span>{{ i.nombre }}</span><b>× {{ i.cantidad }}</b></li>
                }
              </ul>
              <button class="btn btn-ok btn-block" (click)="mover(p, 'Entregado')">✅ Marcar como entregado</button>
            </article>
          } @empty {
            <p class="empty">Nada en preparación</p>
          }
        </section>
      </div>
    </div>
  `
})
export class Cocina {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly realtime = inject(RealtimeService);

  readonly pedidos = signal<Pedido[]>([]);
  readonly conectado = signal(false);
  private readonly ahora = signal(Date.now());

  readonly pendientes = computed(() => this.pedidos().filter((p) => p.estado === 'Pendiente'));
  readonly preparando = computed(() => this.pedidos().filter((p) => p.estado === 'Preparando'));

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.cargar();

    const socket = this.realtime.conectar();
    socket.on('connect', () => {
      this.conectado.set(true);
      this.cargar(); // al reconectar, se ponen al día los pedidos
    });
    socket.on('disconnect', () => this.conectado.set(false));
    socket.on('nuevoPedido', (p: Pedido) => {
      this.pedidos.update((ps) => (ps.some((x) => x.id === p.id) ? ps : [...ps, p]));
      this.sonar();
    });
    socket.on('pedidoActualizado', (u: { id: number; estado: Estado }) => this.aplicar(u.id, u.estado));

    const reloj = setInterval(() => this.ahora.set(Date.now()), 30000);
    destroyRef.onDestroy(() => {
      clearInterval(reloj);
      this.realtime.desconectar();
    });
  }

  cargar() {
    this.api.pedidos(true).subscribe({ next: (ps) => this.pedidos.set(ps) });
  }

  mover(p: Pedido, estado: Estado) {
    this.api.cambiarEstado(p.id, estado).subscribe({
      next: () => this.aplicar(p.id, estado),
      error: () => alert('No se pudo actualizar el pedido. Revisa la conexión.')
    });
  }

  minutos(p: Pedido): number {
    return Math.max(0, Math.floor((this.ahora() - new Date(p.fecha).getTime()) / 60000));
  }

  salir() {
    this.auth.salir();
    this.router.navigate(['/ingresar']);
  }

  private aplicar(id: number, estado: Estado) {
    this.pedidos.update((ps) =>
      estado === 'Pendiente' || estado === 'Preparando'
        ? ps.map((p) => (p.id === id ? { ...p, estado } : p))
        : ps.filter((p) => p.id !== id)
    );
  }

  private sonar() {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.connect(vol);
      vol.connect(ctx.destination);
      osc.frequency.value = 880;
      vol.gain.value = 0.08;
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      /* el navegador pudo bloquear el sonido: no pasa nada */
    }
  }
}
