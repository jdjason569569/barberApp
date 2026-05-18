import { IsUUID, IsOptional, IsISO8601, IsEnum } from 'class-validator';
import { AppointmentStatus } from '../entities/appointment.entity';

export class UpdateAppointmentDto {
  @IsUUID('4', { message: 'userId debe ser un UUID v4 válido' })
  @IsOptional()
  userId?: string;

  @IsUUID('4', { message: 'barberId debe ser un UUID v4 válido' })
  @IsOptional()
  barberId?: string;

  @IsISO8601({}, { message: 'date debe ser una cadena en formato ISO-8601 válido' })
  @IsOptional()
  date?: string;

  @IsEnum(AppointmentStatus, { message: 'status debe ser un estado de cita válido' })
  @IsOptional()
  status?: AppointmentStatus;
}
