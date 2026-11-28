
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Rol } from '../../roles/entities/rol.entity';
import { Proyecto } from '../../proyectos/entities/proyecto.entity';
import { Tarea } from '../../tareas/entities/tarea.entity';

@Entity({ name: 'usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  correo: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ name: 'id_rol', type: 'int', unsigned: true })
  idRol: number;

  @ManyToOne(() => Rol, (rol) => rol.usuarios, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'id_rol' })
  rol: Rol;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  @CreateDateColumn({
    name: 'creado_en',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  creadoEn: Date;

  @OneToMany(() => Proyecto, (proyecto) => proyecto.creador)
  proyectosCreados: Proyecto[];

  @OneToMany(() => Tarea, (tarea) => tarea.asignado)
  tareasAsignadas: Tarea[];
}
