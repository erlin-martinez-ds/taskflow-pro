import {
  ForbiddenException,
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
import { NotificacionesGateway } from '../websockets/notificaciones.gateway';

@Injectable()
export class TareasService {
  constructor(
    @InjectRepository(Tarea)
    private readonly tareaRepository: Repository<Tarea>,

    @InjectRepository(Proyecto)
    private readonly proyectoRepository: Repository<Proyecto>,

    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,

    private readonly notificacionesGateway: NotificacionesGateway,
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

    const tareaGuardada = await this.tareaRepository.save(tarea);

    this.notificacionesGateway.notificarTareaAsignada(
      tareaGuardada.idAsignado,
      {
        idTarea: tareaGuardada.id,
        titulo: tareaGuardada.titulo,
        idProyecto: tareaGuardada.idProyecto,
      },
    );

    return tareaGuardada;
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

  async actualizar(id: number, datos: ActualizarTareaDto, idUsuario: number) {
    const tarea = await this.buscarPorId(id);

    const estadoAnterior = tarea.estado;
    const idAsignadoAnterior = tarea.idAsignado;

    // Solo el desarrollador asignado puede cambiar el estado.
    if (datos.estado !== undefined && tarea.idAsignado !== idUsuario) {
      throw new ForbiddenException(
        'Solo el desarrollador asignado puede cambiar el estado de esta tarea',
      );
    }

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

    if (datos.descripcion !== undefined) {
      tarea.descripcion = datos.descripcion;
    }

    if (datos.estado !== undefined) tarea.estado = datos.estado;

    const tareaActualizada = await this.tareaRepository.save(tarea);

    // Notificar al nuevo desarrollador cuando cambia la asignación.
    if (tareaActualizada.idAsignado !== idAsignadoAnterior) {
      this.notificacionesGateway.notificarTareaAsignada(
        tareaActualizada.idAsignado,
        {
          idTarea: tareaActualizada.id,
          titulo: tareaActualizada.titulo,
          idProyecto: tareaActualizada.idProyecto,
        },
      );
    }

    // Notificar cuando realmente cambia el estado.
    if (
      datos.estado !== undefined &&
      tareaActualizada.estado !== estadoAnterior
    ) {
      const proyecto = await this.proyectoRepository.findOneBy({
        id: tareaActualizada.idProyecto,
      });

      if (proyecto) {
        this.notificacionesGateway.notificarCambioEstado(
          [proyecto.idCreador, tareaActualizada.idAsignado],
          {
            idTarea: tareaActualizada.id,
            titulo: tareaActualizada.titulo,
            estado: tareaActualizada.estado,
            idProyecto: tareaActualizada.idProyecto,
          },
        );
      }
    }

    return tareaActualizada;
  }

  async eliminar(id: number) {
    const tarea = await this.buscarPorId(id);
    await this.tareaRepository.remove(tarea);

    return { mensaje: 'Tarea eliminada correctamente' };
  }
}
