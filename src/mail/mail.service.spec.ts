import { Test, TestingModule } from '@nestjs/testing';
import { MailerService } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';

describe('MailService', () => {
  let service: MailService;
  let sendMail: jest.Mock;

  beforeEach(async () => {
    sendMail = jest.fn().mockResolvedValue(undefined);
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

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        html: expect.stringContaining('&lt;Developer&gt;'),
      }),
    );
    expect(sendMail.mock.calls[0][0].html).toContain('Nueva tarea asignada');
  });
});
