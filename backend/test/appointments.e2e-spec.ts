import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../src/users/users.module';
import { AppointmentsModule } from '../src/appointments/appointments.module';
import { User, UserRole } from '../src/users/entities/user.entity';
import { Appointment } from '../src/appointments/entities/appointment.entity';
import { UsersService } from '../src/users/users.service';

describe('AppointmentsController (e2e)', () => {
  let app: INestApplication;
  let usersService: UsersService;

  // Variables para almacenar usuarios de prueba
  let testClient: User;
  let testBarber: User;
  let anotherBarber: User;
  let testAdmin: User;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Usar base de datos SQLite en memoria para que el test sea independiente y no dependa de Postgres corriendo
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [User, Appointment],
          synchronize: true,
        }),
        UsersModule,
        AppointmentsModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Habilitar la validación global idéntica a main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    usersService = moduleFixture.get<UsersService>(UsersService);

    // Crear usuarios semilla para las pruebas
    testClient = await usersService.create({
      name: 'Client Test',
      email: 'client@test.com',
      role: UserRole.CLIENT,
    });

    testBarber = await usersService.create({
      name: 'Barber Test',
      email: 'barber@test.com',
      role: UserRole.BARBER,
    });

    anotherBarber = await usersService.create({
      name: 'Barber 2 Test',
      email: 'barber2@test.com',
      role: UserRole.BARBER,
    });

    testAdmin = await usersService.create({
      name: 'Admin Test',
      email: 'admin@test.com',
      role: UserRole.ADMIN,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /appointments', () => {
    it('debería crear una cita exitosamente con estado CONFIRMED (201)', async () => {
      // Programar cita 2 horas en el futuro
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 2);

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: futureDate.toISOString(),
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.userId).toBe(testClient.id);
      expect(response.body.barberId).toBe(testBarber.id);
      expect(response.body.status).toBe('CONFIRMED');
      expect(response.body).toHaveProperty('createdAt');
    });

    it('debería retornar 400 Bad Request si la fecha está en el pasado', async () => {
      const pastDate = new Date();
      pastDate.setHours(pastDate.getHours() - 1);

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: pastDate.toISOString(),
        })
        .expect(400);

      expect(response.body.message).toContain('La fecha de la cita debe ser posterior a la hora actual');
    });

    it('debería retornar 400 Bad Request si los datos del DTO son inválidos', async () => {
      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: 'no-es-un-uuid',
          barberId: testBarber.id,
          date: 'no-es-una-fecha',
        })
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          expect.stringContaining('userId debe ser un UUID v4 válido'),
          expect.stringContaining('date debe ser una cadena en formato ISO-8601 válido'),
        ]),
      );
    });

    it('debería retornar 404 Not Found si el cliente no existe', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 5);
      const fakeUuid = 'd3b07384-d113-4956-a5db-257a5814529f';

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: fakeUuid,
          barberId: testBarber.id,
          date: futureDate.toISOString(),
        })
        .expect(404);

      expect(response.body.message).toContain(`El cliente con ID ${fakeUuid} no existe`);
    });

    it('debería retornar 404 Not Found si el barbero no existe', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 5);
      const fakeUuid = '85f95f4e-28db-4efd-b94f-a49622d1001f';

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: fakeUuid,
          date: futureDate.toISOString(),
        })
        .expect(404);

      expect(response.body.message).toContain(`El barbero con ID ${fakeUuid} no existe`);
    });

    it('debería retornar 400 Bad Request si el rol del userId no es CLIENT', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 5);

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          // El barbero no puede actuar como cliente que agenda
          userId: testBarber.id,
          barberId: anotherBarber.id,
          date: futureDate.toISOString(),
        })
        .expect(400);

      expect(response.body.message).toContain('El usuario que agenda la cita debe tener el rol CLIENT');
    });

    it('debería retornar 400 Bad Request si el rol del barberId no es BARBER', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 5);

      const response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testAdmin.id, // El admin no es barbero
          date: futureDate.toISOString(),
        })
        .expect(400);

      expect(response.body.message).toContain('El barbero asignado debe tener el rol BARBER');
    });

    it('debería retornar 409 Conflict si el barbero ya tiene una cita reservada dentro de un intervalo de 30 minutos', async () => {
      const baseDate = new Date();
      baseDate.setHours(baseDate.getHours() + 10);

      // 1. Reservar primera cita exitosamente a las baseDate (ej: 18:00)
      await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: baseDate.toISOString(),
        })
        .expect(201);

      // 2. Intentar reservar a las 18:15 (Conflicto, diferencia < 30 mins)
      const conflictDate15 = new Date(baseDate.getTime() + 15 * 60 * 1000);
      let response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: conflictDate15.toISOString(),
        })
        .expect(409);

      expect(response.body.message).toContain('conflicto de horarios');

      // 3. Intentar reservar a las 17:45 (Conflicto, diferencia < 30 mins)
      const conflictDateMinus15 = new Date(baseDate.getTime() - 15 * 60 * 1000);
      response = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: conflictDateMinus15.toISOString(),
        })
        .expect(409);

      expect(response.body.message).toContain('conflicto de horarios');

      // 4. Intentar reservar a las 18:30 (Exitoso, diferencia es exactamente 30 mins)
      const validDate30 = new Date(baseDate.getTime() + 30 * 60 * 1000);
      await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: testBarber.id,
          date: validDate30.toISOString(),
        })
        .expect(201);
    });
  });

  describe('GET /appointments', () => {
    it('debería listar todas las citas registradas', async () => {
      const response = await request(app.getHttpServer())
        .get('/appointments')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /appointments/:id', () => {
    it('debería retornar los detalles de una cita por su ID', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 12);

      const createResponse = await request(app.getHttpServer())
        .post('/appointments')
        .send({
          userId: testClient.id,
          barberId: anotherBarber.id,
          date: futureDate.toISOString(),
        })
        .expect(201);

      const appointmentId = createResponse.body.id;

      const getResponse = await request(app.getHttpServer())
        .get(`/appointments/${appointmentId}`)
        .expect(200);

      expect(getResponse.body.id).toBe(appointmentId);
      expect(getResponse.body.userId).toBe(testClient.id);
      expect(getResponse.body.barberId).toBe(anotherBarber.id);
    });

    it('debería retornar 400 Bad Request si el ID no es un UUID v4', async () => {
      await request(app.getHttpServer())
        .get('/appointments/123-abc')
        .expect(400);
    });

    it('debería retornar 404 Not Found si el ID de cita no existe', async () => {
      const fakeUuid = 'd3b07384-d113-4956-a5db-257a5814529f';
      await request(app.getHttpServer())
        .get(`/appointments/${fakeUuid}`)
        .expect(404);
    });
  });
});
