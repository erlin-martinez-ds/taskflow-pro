import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Usuario } from './entities/usuario.entity';
import { Rol } from '../roles/entities/rol.entity';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';
import { CommonModule } from '../common/common.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, Rol]),
    CommonModule,
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService, JwtAuthGuard],
  exports: [UsuariosService, TypeOrmModule],
})
export class UsuariosModule {}