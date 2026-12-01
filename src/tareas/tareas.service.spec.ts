import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MailService } from '../mail/mail.service';
import { Proyecto } from '../proyectos/entities/proyecto.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Tarea, EstadoTarea } from './entities/tarea.entity';
import { NotificacionesGateway } from '../websockets/notificaciones.gateway';
import { TareasService } from './tareas.service';

jest.mock('@nestjs/typeorm', () => {
  const { Inject } =
    jest.requireActual<typeof import('@nestjs/common')>('@nestjs/common');

  return {
    InjectRepository: (entity: { name: string }) =>
      Inject(`${entity.name}Repository`),
    getRepositoryToken: (entity: { name: string }) =>
      `${entity.name}Repository`,
  };
});

jest.mock('../websockets/notificaciones.gateway', () => ({
  NotificacionesGateway: class NotificacionesGateway {},
}));

describe('TareasService', () => {
  let service: TareasService;
  let tareaRepository: Pick<Repository<Tarea>, 'findOne' | 'save'>;
  let proyectoRepository: Pick<Repository<Proyecto>, 'findOneBy'>;
  let usuarioRepository: Pick<Repository<Usuario>, 'findOneBy'>;
  let enviarNotificacionTareaCompletada: jest.Mock;

  beforeEach(async () => {
    tareaRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };
    proyectoRepository = {
      findOneBy: jest.fn(),
    };
    usuarioRepository = {
      findOneBy: jest.fn(),
    };
    enviarNotificacionTareaCompletada = jest.fn().mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TareasService,
        {
          provide: getRepositoryToken(Tarea),
          useValue: tareaRepository,
        },
        {
          provide: getRepositoryToken(Proyecto),
          useValue: proyectoRepository,
        },
        {
          provide: getRepositoryToken(Usuario),
          useValue: usuarioRepository,
        },
        {
          provide: NotificacionesGateway,
          useValue: {
            notificarCambioEstado: jest.fn(),
            notificarTareaAsignada: jest.fn(),
          },
        },
        {
          provide: MailService,
          useValue: {
            enviarAsignacionTarea: jest.fn(),
            enviarNotificacionTareaCompletada,
          },
        },
      ],
    }).compile();

    service = module.get<TareasService>(TareasService);
  });

  it('emails the project manager when a task becomes completed', async () => {
    const tarea = Object.assign(new Tarea(), {
      id: 1,
      estado: EstadoTarea.EN_PROGRESO,
      idAsignado: 10,
      idProyecto: 20,
      titulo: 'Implementar funcionalidad',
    });
    const proyecto = Object.assign(new Proyecto(), {
      id: 20,
      idCreador: 30,
      nombre: 'TaskFlow',
    });
    const gerente = Object.assign(new Usuario(), {
      id: 30,
      nombre: 'Gerente',
      correo: 'gerente@example.com',
    });

    jest.mocked(tareaRepository.findOne).mockResolvedValue(tarea);
    jest.mocked(tareaRepository.save).mockResolvedValue(tarea);
    jest.mocked(proyectoRepository.findOneBy).mockResolvedValue(proyecto);
    jest.mocked(usuarioRepository.findOneBy).mockResolvedValue(gerente);

    await service.actualizar(
      tarea.id,
      { estado: EstadoTarea.COMPLETADA },
      tarea.idAsignado,
    );

    expect(enviarNotificacionTareaCompletada).toHaveBeenCalledWith({
      email: gerente.correo,
      nombreGerente: gerente.nombre,
      tituloTarea: tarea.titulo,
      nombreProyecto: proyecto.nombre,
    });
  });

  it('does not email again when an already-completed task is updated', async () => {
    const tarea = Object.assign(new Tarea(), {
      id: 1,
      estado: EstadoTarea.COMPLETADA,
      idAsignado: 10,
      idProyecto: 20,
      titulo: 'Implementar funcionalidad',
    });

    jest.mocked(tareaRepository.findOne).mockResolvedValue(tarea);
    jest.mocked(tareaRepository.save).mockResolvedValue(tarea);

    await service.actualizar(
      tarea.id,
      { estado: EstadoTarea.COMPLETADA },
      tarea.idAsignado,
    );

    expect(enviarNotificacionTareaCompletada).not.toHaveBeenCalled();
    expect(proyectoRepository.findOneBy).not.toHaveBeenCalled();
  });
});
