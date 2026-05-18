# Reglas Globales de Desarrollo

Para garantizar la calidad del código, el orden y la alineación en este proyecto multi-agente, se deben respetar de forma estricta las siguientes reglas globales:

1. **Siempre trabajar en tareas pequeñas**:
   Divide las tareas complejas en el menor componente funcional posible. Esto facilita la revisión, las pruebas y reduce la probabilidad de errores.

2. **No generar más de 1 feature por iteración**:
   Enfócate en construir, probar e integrar una sola funcionalidad a la vez antes de pasar a la siguiente iteración.

3. **Siempre responder con código ejecutable**:
   Todo código entregado o sugerido debe ser sintácticamente correcto, estar completo y estar listo para ejecutarse sin marcadores de posición (*placeholders*) confusos.

4. **Si falta contexto → preguntar**:
   Ante cualquier duda sobre requisitos, lógica de negocio o integraciones existentes, detén la implementación y consulta al usuario para aclarar los detalles.

5. **Nunca asumir endpoints sin definirlos en un archivo md**:
   Cualquier endpoint de la API REST backend debe estar previamente documentado y aprobado en un archivo de especificaciones `.md` (por ejemplo, en la carpeta `contex`) antes de empezar a escribir código para el mismo.
