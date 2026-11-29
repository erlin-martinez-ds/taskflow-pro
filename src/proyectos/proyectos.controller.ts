import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ProyectosService } from './proyectos.service';
import { CrearProyectoDto } from './dto/crear-proyecto.dto';
import { ActualizarProyectoDto } from './dto/actualizar-proyecto.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolNombre } from '../common/roles.enum';

@ApiTags('Proyectos')
@ApiBearerAuth()
@Controller('proyectos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProyectosController {
  constructor(private readonly proyectosService: ProyectosService) {}

  @Post()
  @Roles(RolNombre.ADMIN, RolNombre.GERENTE)
  @ApiOperation({ summary: 'Crear un proyecto (ADMIN y GERENTE)' })
  crear(@Body() datos: CrearProyectoDto, @Req() req: { user: { id: number } }) {
    return this.proyectosService.crear(datos, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Consultar todos los proyectos' })
  listar() {
    return this.proyectosService.listar();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un proyecto por su ID' })
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.proyectosService.buscarPorId(id);
  }

  @Patch(':id')
  @Roles(RolNombre.ADMIN, RolNombre.GERENTE)
  @ApiOperation({ summary: 'Actualizar un proyecto (ADMIN y GERENTE)' })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: ActualizarProyectoDto,
    @Req() req: { user: { id: number; rol: RolNombre } },
  ) {
    return this.proyectosService.actualizar(
      id,
      datos,
      req.user.id,
      req.user.rol === RolNombre.ADMIN,
    );
  }

  @Delete(':id')
  @Roles(RolNombre.ADMIN, RolNombre.GERENTE)
  @ApiOperation({ summary: 'Eliminar un proyecto (ADMIN y GERENTE)' })
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.proyectosService.eliminar(id);
  }
}
