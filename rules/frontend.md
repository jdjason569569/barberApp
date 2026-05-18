# Reglas de Desarrollo del Frontend (Angular)

Estas reglas definen los estándares de codificación, diseño y comunicación para la aplicación cliente en Angular.

1. **Usar Angular standalone components**:
   - Todos los nuevos componentes, directivas y pipes deben desarrollarse utilizando la arquitectura **Standalone** (obligatorio por defecto a partir de Angular 17+).
   - Elimina la dependencia de `NgModule` tradicionales. Declara explícitamente cualquier componente interno, directiva o módulo externo de Angular en el arreglo `imports` dentro del decorador `@Component`.
   - Esto asegura un mejor rendimiento general, un empaquetado más ligero (*tree-shaking*) y componentes altamente reutilizables.

2. **Separar lógica en services**:
   - Los componentes deben mantenerse delgados y enfocados únicamente en la presentación visual y la interacción directa del usuario en el DOM.
   - Toda la lógica de negocio, manipulación y almacenamiento de estado, y la comunicación externa con APIs REST debe delegarse a servicios inyectables (`@Injectable({ providedIn: 'root' })`).
   - Se recomienda el uso de la función `inject()` de Angular para una inyección de dependencias moderna y limpia en los componentes standalone.

3. **No consumir APIs no definidas**:
   - El frontend tiene estrictamente prohibido consumir o simular llamadas a endpoints que no estén previamente definidos, documentados y aprobados en los archivos markdown de especificación técnica del proyecto (dentro de la carpeta `contex/`).
   - Los servicios del frontend deben modelar y tipar todas sus peticiones utilizando interfaces e intercambios de datos estrictos mapeados directamente desde la especificación pactada, previniendo incoherencias y errores en tiempo de ejecución.
