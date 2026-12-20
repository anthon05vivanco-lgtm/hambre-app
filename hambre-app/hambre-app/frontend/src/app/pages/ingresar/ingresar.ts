import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { mensajeError } from '../../core/util';
import { Logo } from '../../shared/logo';

@Component({
  selector: 'app-ingresar',
  imports: [FormsModule, RouterLink, Logo],
  template: `
    <div class="login">
      <form class="login-card" (ngSubmit)="entrar()">
        <app-logo />
        <div>
          <h2>Acceso del personal</h2>
          <p style="color: var(--muted); margin: 0.4rem 0 0">Cocina y administración de HAMBRE</p>
        </div>
        <label class="field">
          Usuario
          <input class="input" name="usuario" autocomplete="username" required [(ngModel)]="usuario" />
        </label>
        <label class="field">
          Contraseña
          <input class="input" type="password" name="clave" autocomplete="current-password" required [(ngModel)]="clave" />
        </label>
        @if (error()) {
          <div class="alert">{{ error() }}</div>
        }
        <button class="btn btn-primary" type="submit" [disabled]="cargando()">
          {{ cargando() ? 'Ingresando…' : 'Ingresar' }}
        </button>
        <a routerLink="/" style="text-align: center; color: var(--muted)">← Volver al menú</a>
      </form>
    </div>
  `
})
export class Ingresar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  usuario = '';
  clave = '';
  readonly error = signal('');
  readonly cargando = signal(false);

  entrar() {
    if (!this.usuario.trim() || !this.clave) {
      this.error.set('Escribe tu usuario y contraseña.');
      return;
    }
    this.error.set('');
    this.cargando.set(true);
    this.auth.login(this.usuario.trim(), this.clave).subscribe({
      next: () => {
        const destino = this.route.snapshot.queryParamMap.get('volver');
        this.router.navigateByUrl(destino && destino.startsWith('/') ? destino : '/cocina');
      },
      error: (e) => {
        this.error.set(mensajeError(e, 'No se pudo ingresar.'));
        this.cargando.set(false);
      }
    });
  }
}
