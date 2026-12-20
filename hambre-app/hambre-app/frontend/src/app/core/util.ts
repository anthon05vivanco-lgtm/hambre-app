import { HttpErrorResponse } from '@angular/common/http';

// Saca el mensaje que manda el backend o usa uno por defecto
export function mensajeError(err: unknown, porDefecto: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No hay conexión con el servidor. Intenta de nuevo.';
    return err.error?.mensaje ?? porDefecto;
  }
  return porDefecto;
}
