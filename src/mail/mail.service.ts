import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly mailerService: MailerService) {}

  private esEmailValido(email?: string): boolean {
    return !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private escaparHtml(texto: string): string {
    return texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private cargarPlantilla(
    nombre: string,
    valores: Record<string, string>,
  ): string {
    const ruta = join(__dirname, 'templates', `${nombre}.html`);
    const html = readFileSync(ruta, 'utf-8');

    // Escapa los valores dinámicos antes de insertarlos en el HTML.
    return html.replace(/{{\s*(\w+)\s*}}/g, (_, clave: string) =>
      this.escaparHtml(valores[clave] ?? ''),
    );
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
      const html = this.cargarPlantilla('asignacion-tarea', {
        nombreDesarrollador: datos.nombreDesarrollador,
        tituloTarea: datos.tituloTarea,
        descripcionTarea: datos.descripcionTarea,
        nombreProyecto: datos.nombreProyecto,
        nombreGerente: datos.nombreGerente,
      });

      await this.mailerService.sendMail({
        to: datos.email,
        subject: `Nueva tarea asignada: ${datos.tituloTarea}`,
        html,
      });
    } catch (error) {
      // No se relanza: la asignación ya fue exitosa y no debe revertirse
      this.logger.error(
        `Error enviando correo de asignación a ${datos.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async enviarNotificacionTareaCompletada(datos: {
    email: string;
    nombreGerente: string;
    tituloTarea: string;
    nombreProyecto: string;
  }): Promise<void> {
    if (!this.esEmailValido(datos.email)) {
      this.logger.warn(
        `Correo inválido o no registrado, no se envía notificación de tarea completada: ${datos.email}`,
      );
      return;
    }

    try {
      const html = this.cargarPlantilla('tarea-completada', {
        nombreGerente: datos.nombreGerente,
        tituloTarea: datos.tituloTarea,
        nombreProyecto: datos.nombreProyecto,
      });

      await this.mailerService.sendMail({
        to: datos.email,
        subject: `Tarea completada: ${datos.tituloTarea}`,
        html,
      });
    } catch (error) {
      this.logger.error(
        `Error enviando notificación de tarea completada a ${datos.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
