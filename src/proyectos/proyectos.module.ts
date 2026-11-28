import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Proyecto } from './entities/proyecto.entity';
import { ProyectosController } from './proyectos.controller';
import { ProyectosService } from './proyectos.service';

import { CommonModule } from '../common/common.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Proyecto]),
    CommonModule,
  ],
  controllers: [ProyectosController],
  providers: [ProyectosService, JwtAuthGuard],
  exports: [ProyectosService, TypeOrmModule],
})
export class ProyectosModule {}