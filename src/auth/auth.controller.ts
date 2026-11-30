import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler'; 

import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolNombre } from '../common/roles.enum';
import { RolesGuard } from '../common/guards/roles.guard';

interface RequestAutenticado extends Request {
  user: {
    id: number;
    correo: string;
    rol: string;
  };
}

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('registro')
  @ApiOperation({ summary: 'Registrar un nuevo desarrollador' })
  registrar(@Body() datos: RegistroDto) {
    return this.authService.registrar(datos);
  }
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' })
  login(@Body() datos: LoginDto) {
    return this.authService.login(datos);
  }

  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar la identidad autenticada' })
  perfil(@Req() request: RequestAutenticado) {
    return {
      mensaje: 'Autenticación correcta',
      usuario: request.user,
    };
  }

  @Get('prueba-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolNombre.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Ruta de prueba exclusiva para administradores',
  })
  pruebaAdmin() {
    return {
      mensaje: 'Acceso autorizado para ADMIN',
    };
  }
}
