import { Injectable, inject } from '@angular/core';
import { Socket, io } from 'socket.io-client';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private readonly auth = inject(AuthService);
  private socket?: Socket;

  conectar(): Socket {
    this.desconectar();
    this.socket = io(environment.socketUrl, { auth: { token: this.auth.token() } });
    return this.socket;
  }

  desconectar() {
    this.socket?.disconnect();
    this.socket = undefined;
  }
}
