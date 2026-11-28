import { Controller, Get, UseGuards } from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UsuariosService } from './usuarios.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolNombre } from '../common/roles.enum';
import { Body, Post } from '@nestjs/common';
import { CrearUsuarioAdminDto } from './dto/crear-usuario-admin.dto';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolNombre.ADMIN, RolNombre.GERENTE)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Consultar usuarios (ADMIN y GERENTE)',
  })
  listarUsuarios() {
    return this.usuariosService.listarUsuarios();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolNombre.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Crear un usuario (solo ADMIN)',
  })
  crearUsuario(@Body() datos: CrearUsuarioAdminDto) {
    return this.usuariosService.crearUsuario(datos, datos.rol);
  }
}
