# Skill: create_crud_endpoints
Description: Genera endpoints REST completos en NestJS con validación estricta y control de errores.

## Paso a paso / Instrucciones

1. **Diseño de Endpoints REST**:
   Los controladores de NestJS deben seguir las convenciones de rutas REST y usar decoradores correspondientes:
   - `@Post()` - Crear un recurso. Retorna `201 Created`.
   - `@Get()` - Listar recursos. Retorna `200 OK`.
   - `@Get(':id')` - Obtener un recurso por ID. Retorna `200 OK` o `404 Not Found`.
   - `@Patch(':id')` - Actualizar parcialmente un recurso. Retorna `200 OK` o `404 Not Found`.
   - `@Delete(':id')` - Eliminar un recurso. Retorna `200 OK`, `204 No Content` o `404 Not Found`.

2. **Validación con DTOs (Data Transfer Objects)**:
   - Instala `class-validator` y `class-transformer` si no están instalados.
   - Crea archivos `.dto.ts` en una carpeta `dto/` dentro de tu módulo (ej. `create-appointment.dto.ts`).
   - Define la clase y usa decoradores de validación de forma estricta:
     ```typescript
     import { IsUUID, IsNotEmpty, IsDateString } from 'class-validator';

     export class CreateAppointmentDto {
       @IsUUID('4')
       @IsNotEmpty()
       userId: string;

       @IsUUID('4')
       @IsNotEmpty()
       barberId: string;

       @IsDateString()
       @IsNotEmpty()
       date: string;
     }
     ```

3. **Manejo de Errores y Excepciones HTTP**:
   NestJS proporciona excepciones HTTP listas para usar. Lánzalas en la capa del servicio cuando ocurran fallos en las validaciones de negocio:
   - `new BadRequestException('Mensaje')` -> Retorna `400 Bad Request`.
   - `new NotFoundException('Mensaje')` -> Retorna `404 Not Found`.
   - `new ConflictException('Mensaje')` -> Retorna `409 Conflict` (ej. cuando hay un choque de horarios).

4. **Implementación en el Controlador**:
   ```typescript
   @Post()
   async create(@Body() createDto: CreateAppointmentDto) {
     return await this.service.create(createDto);
   }
   ```

5. **Implementación en el Servicio (con TypeORM)**:
   ```typescript
   async create(createDto: CreateAppointmentDto): Promise<Appointment> {
     // 1. Validaciones de negocio (ej. verificar disponibilidad)
     const exists = await this.repository.findOne({ where: { date: createDto.date } });
     if (exists) {
       throw new ConflictException('El horario ya está ocupado');
     }

     // 2. Creación e inserción del registro
     const appointment = this.repository.create(createDto);
     return await this.repository.save(appointment);
   }
   ```
