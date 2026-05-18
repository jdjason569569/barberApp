# Skill: create_nest_module
Description: Crea módulo, controller y service en NestJS de forma modular y limpia.

## Paso a paso / Instrucciones

1. **Uso de Nest CLI**:
   Para mantener la consistencia y la estructura recomendada por NestJS, utiliza los comandos de generación de Nest CLI desde el directorio del backend (`backend/`):
   ```bash
   # Generar un recurso completo (Módulo, Controlador, Servicio y DTOs) de forma interactiva/automática
   npx nest g resource <name> --no-spec

   # O generar individualmente para mayor control:
   npx nest g mo <name>
   npx nest g co <name> --no-spec
   npx nest g s <name> --no-spec
   ```
   *Nota: Se recomienda usar `--no-spec` si se van a escribir pruebas personalizadas o unitarias por separado para evitar ruido de archivos temporales.*

2. **Estructura Arquitectónica Obligatoria**:
   Cada módulo de negocio debe contener:
   - **`<name>.module.ts`**: Define la clase del módulo y gestiona las importaciones, exportaciones y proveedores (`providers`, `controllers`).
   - **`<name>.controller.ts`**: Capa de control HTTP. Debe usar decoradores `@Controller()`, `@Post()`, `@Get()`, etc., y validar la entrada con DTOs.
   - **`<name>.service.ts`**: Capa de negocio. Implementa métodos asíncronos (`async/await`) para interactuar con la base de datos o lógica de negocio.

3. **Inyección de Dependencias**:
   - Declara el servicio en los `providers` del módulo.
   - Inyecta el servicio en el constructor del controlador:
     ```typescript
     constructor(private readonly service: NameService) {}
     ```

4. **Exportaciones**:
   Si el servicio de este módulo es requerido por otro módulo (ej. `UsersService` en `AppointmentsModule`), expórtalo en el arreglo `exports` del módulo de origen e importa el módulo en el módulo de destino.
