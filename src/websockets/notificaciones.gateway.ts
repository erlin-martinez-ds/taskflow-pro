import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

import { UsuariosService } from '../usuarios/usuarios.service';

interface DatosToken {
  sub: number;
}

@WebSocketGateway()
@Injectable()
export class NotificacionesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly usuariosService: UsuariosService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const tokenRecibido = client.handshake.auth?.token;

      if (typeof tokenRecibido !== 'string' || !tokenRecibido.trim()) {
        throw new Error('Token no proporcionado');
      }

      const token = tokenRecibido.replace(/^Bearer\s+/i, '');

      const payload = await this.jwtService.verifyAsync<DatosToken>(token);

      if (!Number.isInteger(payload.sub) || payload.sub <= 0) {
        throw new Error('Identificador de usuario inválido');
      }

      const usuario = await this.usuariosService.buscarPorId(payload.sub);

      if (!usuario.activo) {
        throw new Error('Usuario inactivo');
      }

      client.data.usuarioId = usuario.id;

      await client.join(`usuario:${usuario.id}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    const usuarioId = client.data.usuarioId;

    if (usuarioId) {
      client.leave(`usuario:${usuarioId}`);
    }
  }

  notificarTareaAsignada(
    idUsuario: number,
    datos: {
      idTarea: number;
      titulo: string;
      idProyecto: number;
    },
  ): void {
    this.server.to(`usuario:${idUsuario}`).emit('tarea.asignada', datos);
  }

  notificarCambioEstado(
    destinatarios: number[],
    datos: {
      idTarea: number;
      titulo: string;
      estado: string;
      idProyecto: number;
    },
  ): void {
    const usuariosUnicos = [...new Set(destinatarios)];

    for (const idUsuario of usuariosUnicos) {
      this.server
        .to(`usuario:${idUsuario}`)
        .emit('tarea.estado.actualizado', datos);
    }
  }
}
