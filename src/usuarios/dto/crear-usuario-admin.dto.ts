
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { RolNombre } from '../../common/roles.enum';

export class CrearUsuarioAdminDto {
  @ApiProperty({ example: 'Carlos Pérez' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre: string;

  @ApiProperty({ example: 'carlos@taskflow.com' })
  @IsEmail()
  @MaxLength(150)
  correo: string;

  @ApiProperty({
    example: 'ClaveSegura2026!',
    minLength: 8,
    maxLength: 72,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @ApiProperty({
    enum: RolNombre,
    example: RolNombre.DESARROLLADOR,
  })
  @IsEnum(RolNombre)
  rol: RolNombre;
}
