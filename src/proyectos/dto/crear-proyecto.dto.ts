import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CrearProyectoDto {
  @ApiProperty({ example: 'Sistema de gestión de tareas' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombre: string;

  @ApiPropertyOptional({
    example: 'Proyecto para organizar las tareas del equipo',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string;

  @ApiProperty({ example: '2026-10-15' })
  @IsDateString()
  fechaInicio: string;

  @ApiProperty({ example: '2026-12-15' })
  @IsDateString()
  fechaFin: string;
}