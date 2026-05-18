# Reglas de Desarrollo del Backend (NestJS)

Estas reglas definen los estándares de codificación, diseño y rendimiento para el backend del proyecto.

1. **Usar arquitectura modular NestJS**:
   - Cada recurso o funcionalidad del negocio debe estar encapsulado en su propio módulo independiente (ej. `UsersModule`, `AppointmentsModule`, `ServicesModule`).
   - Evita acoplamientos innecesarios. Exporta explícitamente en el módulo solo los proveedores que sean necesarios para otros módulos.
   - Los controladores deben ser ligeros, encargándose únicamente de la capa de transporte HTTP (rutas, códigos de estado, DTOs). Delega toda la lógica de negocio a los servicios correspondientes.

2. **Validaciones con DTOs**:
   - Todas las peticiones HTTP que contengan datos de entrada (a través de `@Body()`, `@Query()` o `@Param()`) deben validarse de manera estricta utilizando DTOs (Data Transfer Objects).
   - Utiliza decoradores de `class-validator` (ej. `@IsString()`, `@IsNotEmpty()`, `@IsEmail()`, `@IsOptional()`) y tipado estricto.
   - Habilita de forma global el `ValidationPipe` en la aplicación de NestJS con las opciones `whitelist: true` y `forbidNonWhitelisted: true` para filtrar y rechazar automáticamente propiedades no declaradas en el DTO.

3. **Usar async/await**:
   - Todas las operaciones que involucren E/S asíncronas (consultas a base de datos PostgreSQL mediante TypeORM, llamadas a APIs externas, etc.) deben implementarse utilizando la sintaxis moderna `async/await` en lugar de Promesas encadenadas con `.then()` o llamadas síncronas bloqueantes.
   - Asegura la captura de errores mediante bloques `try/catch` adecuados o mediante filtros globales de excepciones de NestJS para retornar siempre respuestas HTTP claras y consistentes al cliente.
