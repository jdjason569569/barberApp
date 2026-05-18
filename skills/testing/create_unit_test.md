# Skill: create_unit_test
Description: Genera tests unitarios en NestJS y Angular utilizando Jest

## Paso a paso / Instrucciones

1. **Configuración de Jest**:
   - En NestJS, Jest suele estar configurado por defecto en `package.json` y `jest.config.js`.
   - En Angular, puedes usar `@angular-builders/jest` o `@briebug/jest-schematic` para reemplazar Karma/Jasmine con Jest:
     ```bash
     npx ng add @briebug/jest-schematic
     ```

2. **Estructura Básica de un Unit Test (NestJS Service)**:
   Crea un archivo `.spec.ts` para probar la lógica de negocio aislada usando mocks:
   ```typescript
   import { Test, TestingModule } from '@nestjs/testing';
   import { UsersService } from './users.service';
   import { getRepositoryToken } from '@nestjs/typeorm';
   import { User } from './entities/user.entity';

   describe('UsersService', () => {
     let service: UsersService;
     let mockRepository = {
       findOne: jest.fn(),
       create: jest.fn(),
       save: jest.fn(),
     };

     beforeEach(async () => {
       const module: TestingModule = await Test.createTestingModule({
         providers: [
           UsersService,
           {
             provide: getRepositoryToken(User),
             useValue: mockRepository,
           },
         ],
       }).compile();

       service = module.get<UsersService>(UsersService);
     });

     it('debería retornar un usuario por ID', async () => {
       const mockUser = { id: 1, email: 'test@test.com' };
       mockRepository.findOne.mockResolvedValue(mockUser);

       const result = await service.findOne(1);
       expect(result).toEqual(mockUser);
       expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
     });
   });
   ```

3. **Ejecutar las pruebas**:
   - NestJS: `npm run test` o `npm run test:watch`
   - Angular: `npm run test` o `npx jest`
