import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
  Req,
} from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { TareasService } from './tareas.service';
import { CrearTareaDto } from './dto/crear-tarea.dto';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolNombre } from '../common/roles.enum';

@ApiTags('Tareas')
@ApiBearerAuth()
@Controller('tareas')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolNombre.ADMIN, RolNombre.GERENTE, RolNombre.DESARROLLADOR)
export class TareasController {
  constructor(private readonly tareasService: TareasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una tarea' })
  crear(@Body() datos: CrearTareaDto) {
    return this.tareasService.crear(datos);
  }

  @Get()
  @ApiOperation({ summary: 'Consultar todas las tareas' })
  listar() {
    return this.tareasService.listar();
  }

  @Get('proyecto/:idProyecto')
  @ApiOperation({ summary: 'Consultar tareas de un proyecto' })
  listarPorProyecto(@Param('idProyecto', ParseIntPipe) idProyecto: number) {
    return this.tareasService.listarPorProyecto(idProyecto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una tarea por ID' })
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.tareasService.buscarPorId(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una tarea' })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: ActualizarTareaDto,
    @Req() req: { user: { id: number } },
  ) {
    return this.tareasService.actualizar(id, datos, req.user.id);
  }

  @Delete(':id')
  @Roles(RolNombre.ADMIN, RolNombre.GERENTE)
  @ApiOperation({ summary: 'Eliminar una tarea (ADMIN y GERENTE)' })
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.tareasService.eliminar(id);
  }
}
