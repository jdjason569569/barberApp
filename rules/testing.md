# Reglas de Desarrollo de Testing

Estas reglas establecen los requisitos y estándares obligatorios de pruebas de software para garantizar la estabilidad y correcto funcionamiento del backend y frontend del proyecto.

1. **Todo endpoint debe tener test**:
   - Cada endpoint expuesto por los controladores de NestJS en el backend debe contar obligatoriamente con pruebas de integración o E2E que validen su comportamiento completo de extremo a extremo.
   - Las pruebas de endpoints deben cubrir:
     - **Flujos exitosos**: Retornando la respuesta esperada y el código de estado HTTP adecuado (ej. `200 OK` o `201 Created`).
     - **Flujos de error**: Validaciones fallidas de DTOs, tokens de autenticación inválidos o expirados, y recursos inexistentes (retornando códigos como `400 Bad Request`, `401 Unauthorized` o `404 Not Found`).
   - Se debe utilizar `Supertest` junto con el módulo de pruebas de NestJS (`@nestjs/testing`) para simular las peticiones HTTP de manera aislada y controlada.

2. **Todo componente debe tener test**:
   - Cada componente visual creado en el frontend (Angular Standalone Components) debe ir acompañado sin excepción de su respectivo archivo de especificación de pruebas unitarias (`.spec.ts`).
   - Las pruebas de componentes deben certificar que:
     - El componente se renderiza correctamente en el DOM.
     - Los eventos de interacción del usuario (clicks de botones, envíos de formularios reactivos) desencadenan los flujos lógicos correctos.
     - El estado del componente cambie en respuesta a la interacción o el ciclo de vida del componente.
   - Utiliza mocks y espías de Jest para aislar los servicios inyectados y simular respuestas controladas sin realizar peticiones reales a la red durante los tests.
