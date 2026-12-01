import { Test, TestingModule } from '@nestjs/testing';
import { MailerService } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';

describe('MailService', () => {
  type MailMessage = { to: string; subject: string; html: string };

  let service: MailService;
  let sendMail: jest.MockedFunction<(message: MailMessage) => Promise<void>>;

  beforeEach(async () => {
    sendMail = jest
      .fn<(message: MailMessage) => Promise<void>>()
      .mockResolvedValue(undefined);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        { provide: MailerService, useValue: { sendMail } },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('loads the assignment template and escapes values before sending', async () => {
    await service.enviarAsignacionTarea({
      email: 'developer@example.com',
      nombreDesarrollador: '<Developer>',
      tituloTarea: 'Task',
      descripcionTarea: 'Description',
      nombreProyecto: 'Project',
      nombreGerente: 'Manager',
    });

    const sentMessage = sendMail.mock.calls[0]?.[0];
    expect(sentMessage?.html).toContain('&lt;Developer&gt;');
    expect(sentMessage?.html).toContain('Nueva tarea asignada');
  });

  it('sends the task-completed notification using its HTML template', async () => {
    await service.enviarNotificacionTareaCompletada({
      email: 'manager@example.com',
      nombreGerente: '<Manager>',
      tituloTarea: 'Task',
      nombreProyecto: 'Project',
    });

    const sentMessage = sendMail.mock.calls[0]?.[0];
    expect(sentMessage?.to).toBe('manager@example.com');
    expect(sentMessage?.subject).toBe('Tarea completada: Task');
    expect(sentMessage?.html).toContain('&lt;Manager&gt;');
    expect(sentMessage?.html).toContain('Tarea completada');
  });
});
