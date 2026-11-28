import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Tarea, EstadoTarea } from './entities/tarea.entity';
import { Proyecto } from '../proyectos/entities/proyecto.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { CrearTareaDto } from './dto/crear-tarea.dto';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto';

@Injectable()
export class TareasService {
  constructor(
    @InjectRepository(Tarea)
    private readonly tareaRepository: Repository<Tarea>,

    @InjectRepository(Proyecto)
    private readonly proyectoRepository: Repository<Proyecto>,

    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  async crear(datos: CrearTareaDto) {
    const proyecto = await this.proyectoRepository.findOneBy({
      id: datos.idProyecto,
    });

    if (!proyecto) {
      throw new NotFoundException('El proyecto indicado no existe');
    }

    const usuario = await this.usuarioRepository.findOneBy({
      id: datos.idAsignado,
    });

    if (!usuario) {
      throw new NotFoundException('El usuario asignado no existe');
    }

    const tarea = this.tareaRepository.create({
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      idProyecto: datos.idProyecto,
      idAsignado: datos.idAsignado,
      estado: datos.estado ?? EstadoTarea.PENDIENTE,
    });

    return this.tareaRepository.save(tarea);
  }

  async listar() {
    return this.tareaRepository.find({
      relations: { proyecto: true, asignado: true },
      order: { id: 'ASC' },
    });
  }

  async buscarPorId(id: number) {
    const tarea = await this.tareaRepository.findOne({
      where: { id },
      relations: { proyecto: true, asignado: true },
    });

    if (!tarea) {
      throw new NotFoundException('La tarea no existe');
    }

    return tarea;
  }

  async listarPorProyecto(idProyecto: number) {
    const proyecto = await this.proyectoRepository.findOneBy({
      id: idProyecto,
    });

    if (!proyecto) {
      throw new NotFoundException('El proyecto no existe');
    }

    return this.tareaRepository.find({
      where: { idProyecto },
      relations: { proyecto: true, asignado: true },
      order: { id: 'ASC' },
    });
  }

  async actualizar(id: number, datos: ActualizarTareaDto) {
    const tarea = await this.buscarPorId(id);

    if (datos.idProyecto !== undefined) {
      const proyecto = await this.proyectoRepository.findOneBy({
        id: datos.idProyecto,
      });

      if (!proyecto) {
        throw new NotFoundException('El proyecto indicado no existe');
      }

      tarea.idProyecto = datos.idProyecto;
    }

    if (datos.idAsignado !== undefined) {
      const usuario = await this.usuarioRepository.findOneBy({
        id: datos.idAsignado,
      });

      if (!usuario) {
        throw new NotFoundException('El usuario asignado no existe');
      }

      tarea.idAsignado = datos.idAsignado;
    }

    if (datos.titulo !== undefined) tarea.titulo = datos.titulo;
    if (datos.descripcion !== undefined) tarea.descripcion = datos.descripcion;
    if (datos.estado !== undefined) tarea.estado = datos.estado;

    return this.tareaRepository.save(tarea);
  }

  async eliminar(id: number) {
    const tarea = await this.buscarPorId(id);
    await this.tareaRepository.remove(tarea);

    return { mensaje: 'Tarea eliminada correctamente' };
  }
}