import { IsUUID, IsNotEmpty, IsISO8601 } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID('4', { message: 'userId debe ser un UUID v4 válido' })
  @IsNotEmpty({ message: 'userId es requerido' })
  userId: string;

  @IsUUID('4', { message: 'barberId debe ser un UUID v4 válido' })
  @IsNotEmpty({ message: 'barberId es requerido' })
  barberId: string;

  @IsISO8601({}, { message: 'date debe ser una cadena en formato ISO-8601 válido' })
  @IsNotEmpty({ message: 'date es requerido' })
  date: string;
}
