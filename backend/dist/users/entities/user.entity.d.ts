import { Appointment } from '../../appointments/entities/appointment.entity';
export declare enum UserRole {
    CLIENT = "CLIENT",
    BARBER = "BARBER",
    ADMIN = "ADMIN"
}
export declare class User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    appointments: Appointment[];
    barberedAppointments: Appointment[];
}
