import { AppointmentStatus } from '../entities/appointment.entity';
export declare class UpdateAppointmentDto {
    userId?: string;
    barberId?: string;
    date?: string;
    status?: AppointmentStatus;
}
