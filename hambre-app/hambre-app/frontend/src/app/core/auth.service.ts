import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

const CLAVE = 'hambre_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly token = signal<string | null>(this.leer());
  readonly logueado = computed(() => !!this.token());

  login(usuario: string, clave: string) {
    return this.http.post<{ token: string }>(`${environment.apiUrl}/auth/login`, { usuario, clave }).pipe(
      tap((r) => {
        this.token.set(r.token);
        try {
          localStorage.setItem(CLAVE, r.token);
        } catch {
          /* sin almacenamiento: la sesión dura mientras la pestaña esté abierta */
        }
      })
    );
  }

  salir() {
    this.token.set(null);
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* nada que borrar */
    }
  }

  private leer(): string | null {
    try {
      return localStorage.getItem(CLAVE);
    } catch {
      return null;
    }
  }
}
