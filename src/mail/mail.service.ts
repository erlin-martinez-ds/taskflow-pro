import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('MAIL_HOST'),
      port: Number(this.config.get('MAIL_PORT')),
      secure: false,
      auth: {
        user: this.config.get<string>('MAIL_USER'),
        pass: this.config.get<string>('MAIL_PASS'),
      },
    });
  }

  private esEmailValido(email?: string): boolean {
    return !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  async enviarAsignacionTarea(datos: {
    email: string;
    nombreDesarrollador: string;
    tituloTarea: string;
    descripcionTarea: string;
    nombreProyecto: string;
    nombreGerente: string;
  }): Promise<void> {
    if (!this.esEmailValido(datos.email)) {
      this.logger.warn(
        `Correo inválido o no registrado, no se envía asignación: ${datos.email}`,
      );
      return;
    }
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('MAIL_FROM'),
        to: datos.email,
        subject: `Nueva tarea asignada: ${datos.tituloTarea}`,
        html: this.plantillaAsignacion(datos),
      });
    } catch (error) {
      // No se relanza: la asignación ya fue exitosa y no debe revertirse
      this.logger.error(
        `Error enviando correo de asignación a ${datos.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private plantillaAsignacion(d: {
    nombreDesarrollador: string;
    tituloTarea: string;
    descripcionTarea: string;
    nombreProyecto: string;
    nombreGerente: string;
  }): string {
    return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #ddd;border-radius:8px;">
      <div style="background:#1f4e79;color:#fff;padding:16px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;">Nueva tarea asignada</h2>
      </div>
      <div style="padding:20px;">
        <p>Hola <strong>${d.nombreDesarrollador}</strong>,</p>
        <p>Se te ha asignado una nueva tarea:</p>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px;"><strong>Tarea</strong></td><td>${d.tituloTarea}</td></tr>
          <tr><td style="padding:6px;"><strong>Descripción</strong></td><td>${d.descripcionTarea}</td></tr>
          <tr><td style="padding:6px;"><strong>Proyecto</strong></td><td>${d.nombreProyecto}</td></tr>
          <tr><td style="padding:6px;"><strong>Asignada por</strong></td><td>${d.nombreGerente}</td></tr>
        </table>
      </div>
    </div>`;
  }
}
