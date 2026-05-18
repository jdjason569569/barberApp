import { Repository } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UsersService } from '../users/users.service';
export declare class AppointmentsService {
    private readonly appointmentRepository;
    private readonly usersService;
    constructor(appointmentRepository: Repository<Appointment>, usersService: UsersService);
    create(createDto: CreateAppointmentDto): Promise<Appointment>;
    findAll(): Promise<Appointment[]>;
    findOne(id: string): Promise<Appointment>;
    update(id: string, updateDto: UpdateAppointmentDto): Promise<Appointment>;
    swap(id1: string, id2: string): Promise<[Appointment, Appointment]>;
}
