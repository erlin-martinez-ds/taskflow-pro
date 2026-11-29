
import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { UsuariosModule } from '../usuarios/usuarios.module';

import { NotificacionesGateway } from './notificaciones.gateway';

@Module({
  imports: [AuthModule, UsuariosModule],
  providers: [NotificacionesGateway],
  exports: [NotificacionesGateway],
})
export class WebsocketsModule {}
