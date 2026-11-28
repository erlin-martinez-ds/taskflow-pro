import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Usuario } from './entities/usuario.entity';
import { Rol } from '../roles/entities/rol.entity';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,

    @InjectRepository(Rol)
    private readonly rolesRepository: Repository<Rol>,
  ) {}

  async crearUsuario(
    datos: {
      nombre: string;
      correo: string;
      password: string;
    },
    nombreRol = 'DESARROLLADOR',
  ): Promise<Usuario> {
    const correoExistente = await this.usuariosRepository.findOne({
      where: { correo: datos.correo },
    });

    if (correoExistente) {
      throw new ConflictException('El correo ya está registrado');
    }

    const rol = await this.rolesRepository.findOne({
      where: { nombre: nombreRol },
    });

    if (!rol) {
      throw new NotFoundException('El rol solicitado no existe');
    }

    const passwordHash = await bcrypt.hash(datos.password, 12);

    const usuario = this.usuariosRepository.create({
      nombre: datos.nombre,
      correo: datos.correo,
      passwordHash,
      idRol: rol.id,
      rol,
    });

    const usuarioGuardado = await this.usuariosRepository.save(usuario);

    return this.buscarPorId(usuarioGuardado.id);
  }

  async buscarPorCorreo(correo: string): Promise<Usuario | null> {
    return this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.passwordHash')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .where('usuario.correo = :correo', { correo })
      .getOne();
  }

  async buscarPorId(id: number): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOne({
      where: { id },
      relations: { rol: true },
    });

    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }

    return usuario;
  }

  async listarUsuarios() {
    return this.usuariosRepository.find({
      relations: { rol: true },
      order: {
        id: 'ASC',
      },
    });
  }
}
