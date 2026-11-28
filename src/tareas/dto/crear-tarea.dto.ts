import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { EstadoTarea } from '../entities/tarea.entity';

export class CrearTareaDto {
  @ApiProperty({ example: 'Diseñar la pantalla de inicio de sesión' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  titulo: string;

  @ApiPropertyOptional({
    example: 'Crear el diseño y validar los campos del formulario',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  idProyecto: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  idAsignado: number;

  @ApiPropertyOptional({
    enum: EstadoTarea,
    example: EstadoTarea.PENDIENTE,
  })
  @IsOptional()
  @IsEnum(EstadoTarea)
  estado?: EstadoTarea;
}