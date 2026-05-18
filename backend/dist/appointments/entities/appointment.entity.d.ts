import { User } from '../../users/entities/user.entity';
export declare enum AppointmentStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    CANCELLED = "CANCELLED"
}
export declare class Appointment {
    id: string;
    userId: string;
    barberId: string;
    date: Date;
    status: AppointmentStatus;
    createdAt: Date;
    user: User;
    barber: User;
}
