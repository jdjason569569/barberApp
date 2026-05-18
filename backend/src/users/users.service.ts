import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    const count = await this.userRepository.count();
    if (count === 0) {
      // ── Clientes VIP ──────────────────────────────────────────────────────────
      await this.create({ name: 'Juan Perez',       email: 'cliente@test.com',          role: UserRole.CLIENT });
      await this.create({ name: 'Diego Torres',     email: 'diego.t@gmail.com',         role: UserRole.CLIENT });
      await this.create({ name: 'Lucas Silva',      email: 'lucas.s@gmail.com',         role: UserRole.CLIENT });
      await this.create({ name: 'Sofia Castro',     email: 'sofia.c@hotmail.com',       role: UserRole.CLIENT });
      await this.create({ name: 'Andrés Mendoza',   email: 'andres.m@yahoo.com',        role: UserRole.CLIENT });
      await this.create({ name: 'Camila Restrepo',  email: 'camila.r@outlook.com',      role: UserRole.CLIENT });
      await this.create({ name: 'Felipe Gómez',     email: 'felipe.g@gmail.com',        role: UserRole.CLIENT });
      await this.create({ name: 'Valeria Ortiz',    email: 'valeria.o@gmail.com',       role: UserRole.CLIENT });
      await this.create({ name: 'Gabriel Muñoz',    email: 'gabriel.m@outlook.com',     role: UserRole.CLIENT });

      // ── Barberos Especialistas ────────────────────────────────────────────────
      await this.create({ name: 'Carlos Barber',             email: 'barbero@test.com',               role: UserRole.BARBER });
      await this.create({ name: 'Juan Barber Master',        email: 'juan.barber@barberia.com',       role: UserRole.BARBER });
      await this.create({ name: 'Carlos Estilista',          email: 'carlos.r@barberia.com',          role: UserRole.BARBER });
      await this.create({ name: 'Mateo Navaja',              email: 'mateo.navaja@barberia.com',      role: UserRole.BARBER });
      await this.create({ name: 'Alejandro Tijeras',         email: 'alejandro.t@barberia.com',       role: UserRole.BARBER });
      await this.create({ name: 'Sebastián Golden Scissors', email: 'sebastian.g@barberia.com',       role: UserRole.BARBER });
      await this.create({ name: 'Ricardo Pomada VIP',        email: 'ricardo.p@barberia.com',         role: UserRole.BARBER });
      await this.create({ name: 'Daniel Fade Master',        email: 'daniel.f@barberia.com',          role: UserRole.BARBER });
      await this.create({ name: 'Santiago Perfilador',       email: 'santiago.p@barberia.com',        role: UserRole.BARBER });

      // ── Admin ─────────────────────────────────────────────────────────────────
      await this.create({ name: 'Admin Barberia', email: 'admin@test.com', role: UserRole.ADMIN });

      console.log('Base de datos en memoria (SQLite) inicializada con 9 clientes, 9 barberos y 1 admin.');
    }
  }

  async findById(id: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { id } });
  }

  async findAll(role?: UserRole): Promise<User[]> {
    if (role) {
      return await this.userRepository.find({ where: { role } });
    }
    return await this.userRepository.find();
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return await this.userRepository.save(user);
  }
}
