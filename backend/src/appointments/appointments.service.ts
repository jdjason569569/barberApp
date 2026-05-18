import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment, AppointmentStatus } from './entities/appointment.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    private readonly usersService: UsersService,
  ) {}

  async create(createDto: CreateAppointmentDto): Promise<Appointment> {
    const appointmentDate = new Date(createDto.date);
    const now = new Date();

    // 1. Validación de fecha futura
    if (appointmentDate <= now) {
      throw new BadRequestException('La fecha de la cita debe ser posterior a la hora actual del servidor');
    }

    // 2. Validación de existencia y roles
    const client = await this.usersService.findById(createDto.userId);
    if (!client) {
      throw new NotFoundException(`El cliente con ID ${createDto.userId} no existe`);
    }
    if (client.role !== UserRole.CLIENT) {
      throw new BadRequestException('El usuario que agenda la cita debe tener el rol CLIENT');
    }

    const barber = await this.usersService.findById(createDto.barberId);
    if (!barber) {
      throw new NotFoundException(`El barbero con ID ${createDto.barberId} no existe`);
    }
    if (barber.role !== UserRole.BARBER) {
      throw new BadRequestException('El barbero asignado debe tener el rol BARBER');
    }

    // 3. Validación de disponibilidad (Cita de 30 minutos sin solapamiento)
    const startConflict = new Date(appointmentDate.getTime() - 30 * 60 * 1000);
    const endConflict = new Date(appointmentDate.getTime() + 30 * 60 * 1000);

    const conflictingAppointment = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .where('appointment.barberId = :barberId', { barberId: createDto.barberId })
      .andWhere('appointment.status = :status', { status: AppointmentStatus.CONFIRMED })
      .andWhere('appointment.date > :startConflict', { startConflict })
      .andWhere('appointment.date < :endConflict', { endConflict })
      .getOne();

    if (conflictingAppointment) {
      throw new ConflictException(
        'El barbero ya tiene otra cita agendada en la fecha y hora seleccionadas (conflicto de horarios)',
      );
    }

    // 4. Creación y persistencia
    const appointment = this.appointmentRepository.create({
      userId: createDto.userId,
      barberId: createDto.barberId,
      date: appointmentDate,
      status: AppointmentStatus.CONFIRMED,
    });

    return await this.appointmentRepository.save(appointment);
  }

  async findAll(): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      relations: ['user', 'barber'],
    });
  }

  async findOne(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['user', 'barber'],
    });
    if (!appointment) {
      throw new NotFoundException(`La cita con ID ${id} no existe`);
    }
    return appointment;
  }

  async update(id: string, updateDto: UpdateAppointmentDto): Promise<Appointment> {
    const appointment = await this.findOne(id);
    const now = new Date();

    // 1. Validar fecha futura si se actualiza
    let appointmentDate = appointment.date;
    if (updateDto.date) {
      appointmentDate = new Date(updateDto.date);
      if (appointmentDate <= now) {
        throw new BadRequestException('La fecha de la cita debe ser posterior a la hora actual del servidor');
      }
    }

    // 2. Validar cliente si se actualiza
    if (updateDto.userId && updateDto.userId !== appointment.userId) {
      const client = await this.usersService.findById(updateDto.userId);
      if (!client) {
        throw new NotFoundException(`El cliente con ID ${updateDto.userId} no existe`);
      }
      if (client.role !== UserRole.CLIENT) {
        throw new BadRequestException('El usuario que agenda la cita debe tener el rol CLIENT');
      }
      appointment.userId = updateDto.userId;
    }

    // 3. Validar barbero si se actualiza
    let barberId = appointment.barberId;
    if (updateDto.barberId && updateDto.barberId !== appointment.barberId) {
      const barber = await this.usersService.findById(updateDto.barberId);
      if (!barber) {
        throw new NotFoundException(`El barbero con ID ${updateDto.barberId} no existe`);
      }
      if (barber.role !== UserRole.BARBER) {
        throw new BadRequestException('El barbero asignado debe tener el rol BARBER');
      }
      barberId = updateDto.barberId;
      appointment.barberId = updateDto.barberId;
    }

    // 4. Validar disponibilidad si cambia barberId o date
    if (updateDto.date || (updateDto.barberId && updateDto.barberId !== appointment.barberId)) {
      const startConflict = new Date(appointmentDate.getTime() - 30 * 60 * 1000);
      const endConflict = new Date(appointmentDate.getTime() + 30 * 60 * 1000);

      const conflictingAppointment = await this.appointmentRepository
        .createQueryBuilder('appointment')
        .where('appointment.barberId = :barberId', { barberId })
        .andWhere('appointment.status = :status', { status: AppointmentStatus.CONFIRMED })
        .andWhere('appointment.date > :startConflict', { startConflict })
        .andWhere('appointment.date < :endConflict', { endConflict })
        .andWhere('appointment.id != :id', { id })
        .getOne();

      if (conflictingAppointment) {
        throw new ConflictException(
          'El barbero ya tiene otra cita agendada en la fecha y hora seleccionadas (conflicto de horarios)',
        );
      }
      
      appointment.date = appointmentDate;
    }

    // 5. Actualizar estado si se provee
    if (updateDto.status) {
      appointment.status = updateDto.status;
    }

    // Guardar los cambios
    const saved = await this.appointmentRepository.save(appointment);
    
    // Devolver cargando las relaciones
    return await this.findOne(saved.id);
  }

  async swap(id1: string, id2: string): Promise<[Appointment, Appointment]> {
    const appt1 = await this.findOne(id1);
    const appt2 = await this.findOne(id2);

    if (!appt1 || !appt2) {
      throw new NotFoundException('Una o ambas citas no existen');
    }

    const date1 = appt1.date;
    const date2 = appt2.date;

    const barberId1 = appt1.barberId;
    const barberId2 = appt2.barberId;

    // Validar conflicto de horarios para el barbero 1 en la fecha 2
    const startConflict1 = new Date(date2.getTime() - 30 * 60 * 1000);
    const endConflict1 = new Date(date2.getTime() + 30 * 60 * 1000);
    const conflict1 = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .where('appointment.barberId = :barberId', { barberId: barberId1 })
      .andWhere('appointment.status = :status', { status: AppointmentStatus.CONFIRMED })
      .andWhere('appointment.date > :startConflict', { startConflict: startConflict1 })
      .andWhere('appointment.date < :endConflict', { endConflict: endConflict1 })
      .andWhere('appointment.id NOT IN (:...ids)', { ids: [id1, id2] })
      .getOne();

    if (conflict1) {
      throw new ConflictException(
        `Conflicto: El barbero ${appt1.barber?.name || 'de la cita 1'} tiene otra cita en el nuevo horario (${date2.toLocaleString()})`,
      );
    }

    // Validar conflicto de horarios para el barbero 2 en la fecha 1
    const startConflict2 = new Date(date1.getTime() - 30 * 60 * 1000);
    const endConflict2 = new Date(date1.getTime() + 30 * 60 * 1000);
    const conflict2 = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .where('appointment.barberId = :barberId', { barberId: barberId2 })
      .andWhere('appointment.status = :status', { status: AppointmentStatus.CONFIRMED })
      .andWhere('appointment.date > :startConflict', { startConflict: startConflict2 })
      .andWhere('appointment.date < :endConflict', { endConflict: endConflict2 })
      .andWhere('appointment.id NOT IN (:...ids)', { ids: [id1, id2] })
      .getOne();

    if (conflict2) {
      throw new ConflictException(
        `Conflicto: El barbero ${appt2.barber?.name || 'de la cita 2'} tiene otra cita en el nuevo horario (${date1.toLocaleString()})`,
      );
    }

    // Intercambiar las fechas
    appt1.date = date2;
    appt2.date = date1;

    const saved1 = await this.appointmentRepository.save(appt1);
    const saved2 = await this.appointmentRepository.save(appt2);

    return [
      await this.findOne(saved1.id),
      await this.findOne(saved2.id),
    ];
  }
}
