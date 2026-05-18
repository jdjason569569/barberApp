# Skill: create_e2e_test
Description: Genera tests de flujo completo (End-to-End) en el backend y frontend

## Paso a paso / Instrucciones

1. **E2E en el Backend (NestJS con Supertest)**:
   Los tests E2E prueban el flujo completo desde la petición HTTP hasta la base de datos (usualmente una base de datos de pruebas dedicada).
   - Crea un archivo `test/app.e2e-spec.ts`:
     ```typescript
     import { Test, TestingModule } from '@nestjs/testing';
     import { INestApplication } from '@nestjs/common';
     import * as request from 'supertest';
     import { AppModule } from './../src/app.module';

     describe('AppController (e2e)', () => {
       let app: INestApplication;

       beforeEach(async () => {
         const moduleFixture: TestingModule = await Test.createTestingModule({
           imports: [AppModule],
         }).compile();

         app = moduleFixture.createNestApplication();
         await app.init();
       });

       afterEach(async () => {
         await app.close();
       });

       it('/api/servicios (GET) -> deberia listar servicios', () => {
         return request(app.getHttpServer())
           .get('/api/servicios')
           .expect(200)
           .expect((res) => {
             expect(Array.isArray(res.body)).toBe(true);
           });
       });
     });
     ```
   - Ejecuta los tests E2E del backend:
     ```bash
     npm run test:e2e
     ```

2. **E2E en el Frontend (Cypress / Playwright)**:
   - Configura Cypress en el frontend de Angular:
     ```bash
     npx ng add @cypress/schematic
     ```
   - Escribe un flujo E2E simulando el comportamiento del usuario:
     ```typescript
     describe('Flujo de Reserva de Citas', () => {
       it('debería permitir registrarse, ver disponibilidad y agendar cita', () => {
         cy.visit('/login');
         cy.get('#email').type('cliente@test.com');
         cy.get('#password').type('Password123');
         cy.get('button[type="submit"]').click();
         cy.url().should('include', '/dashboard');

         // Ir a reservar cita
         cy.get('#reservar-cita-btn').click();
         cy.get('#barbero-select').select('Juan Pérez');
         cy.get('#fecha-input').type('2026-05-20');
         cy.get('button.confirmar').click();

         // Confirmar éxito
         cy.contains('¡Cita agendada con éxito!').should('be.visible');
       });
     });
     ```
   - Ejecuta los tests del frontend interactivos:
     ```bash
     npx cypress open
     ```
