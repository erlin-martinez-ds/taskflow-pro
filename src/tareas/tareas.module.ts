import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mail/mail.module';

import { Tarea } from './entities/tarea.entity';
import { Proyecto } from '../proyectos/entities/proyecto.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { TareasController } from './tareas.controller';
import { TareasService } from './tareas.service';

import { CommonModule } from '../common/common.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WebsocketsModule } from '../websockets/websockets.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tarea, Proyecto, Usuario]),
    CommonModule,
    WebsocketsModule,
    MailModule,
  ],
  controllers: [TareasController],
  providers: [TareasService, JwtAuthGuard],
  exports: [TareasService, TypeOrmModule],
})
export class TareasModule {}