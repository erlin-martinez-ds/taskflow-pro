import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Proyecto } from './entities/proyecto.entity';
import { CrearProyectoDto } from './dto/crear-proyecto.dto';
import { ActualizarProyectoDto } from './dto/actualizar-proyecto.dto';

@Injectable()
export class ProyectosService {
  constructor(
    @InjectRepository(Proyecto)
    private readonly proyectoRepository: Repository<Proyecto>,
  ) {}

  async crear(datos: CrearProyectoDto, idUsuario: number) {
    this.validarFechas(datos.fechaInicio, datos.fechaFin);

    const proyecto = this.proyectoRepository.create({
      nombre: datos.nombre,
      descripcion: datos.descripcion,
      fechaInicio: datos.fechaInicio,
      fechaFin: datos.fechaFin,
      idCreador: idUsuario,
    });

    return this.proyectoRepository.save(proyecto);
  }

  async listar() {
    return this.proyectoRepository.find({
      relations: { creador: true },
      order: { id: 'ASC' },
    });
  }

  async buscarPorId(id: number) {
    const proyecto = await this.proyectoRepository.findOne({
      where: { id },
      relations: { creador: true },
    });

    if (!proyecto) {
      throw new NotFoundException('El proyecto no existe');
    }

    return proyecto;
  }

  async actualizar(
    id: number,
    datos: ActualizarProyectoDto,
    idUsuario: number,
    esAdmin: boolean,
  ) {
    const proyecto = await this.buscarPorId(id);

    // Solo ADMIN o el creador pueden modificar el proyecto.
    if (!esAdmin && proyecto.idCreador !== idUsuario) {
      throw new ForbiddenException(
        'No tienes permiso para modificar este proyecto',
      );
    }

    const fechaInicio =
      datos.fechaInicio ?? String(proyecto.fechaInicio).slice(0, 10);

    const fechaFin =
      datos.fechaFin ?? String(proyecto.fechaFin).slice(0, 10);
    this.validarFechas(fechaInicio, fechaFin);

    if (datos.nombre !== undefined) proyecto.nombre = datos.nombre;
    if (datos.descripcion !== undefined) {
      proyecto.descripcion = datos.descripcion;
    }
    if (datos.fechaInicio !== undefined) {
      proyecto.fechaInicio = datos.fechaInicio;
    }
    if (datos.fechaFin !== undefined) {
      proyecto.fechaFin = datos.fechaFin;
    }

    return this.proyectoRepository.save(proyecto);
  }

  async eliminar(id: number) {
    const proyecto = await this.buscarPorId(id);
    await this.proyectoRepository.remove(proyecto);

    return { mensaje: 'Proyecto eliminado correctamente' };
  }

  private validarFechas(fechaInicio: string, fechaFin: string) {
    if (fechaFin < fechaInicio) {
      throw new BadRequestException(
        'La fecha de finalización no puede ser anterior a la fecha de inicio',
      );
    }
  }
}
