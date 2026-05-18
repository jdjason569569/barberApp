# Especificación de Feature: Agendar Cita

Esta especificación detalla el diseño técnico, el modelo de datos y el flujo de negocio para agendar citas en la aplicación de Barbería.

---

## 1. Endpoint REST

### **POST /appointments**
Crea una nueva reserva de cita en el sistema para un cliente con un barbero específico en una fecha y hora determinadas.

#### **Cuerpo de la Petición (Request Body - JSON)**
```json
{
  "userId": "d3b07384-d113-4956-a5db-257a5814529f",
  "barberId": "85f95f4e-28db-4efd-b94f-a49622d1001f",
  "date": "2026-05-20T15:30:00.000Z"
}
```

* **userId**: `string` (UUID v4) - Identificador único del cliente que agenda la cita. **Requerido**.
* **barberId**: `string` (UUID v4) - Identificador único del barbero solicitado. **Requerido**.
* **date**: `string` (Format ISO-8601) - Fecha y hora exacta de la cita. **Requerido**. Debe ser una fecha futura.

#### **Respuesta Exitosa (Response - 201 Created)**
```json
{
  "id": "e0a1789b-90f1-4db3-9821-482a178950fc",
  "userId": "d3b07384-d113-4956-a5db-257a5814529f",
  "barberId": "85f95f4e-28db-4efd-b94f-a49622d1001f",
  "date": "2026-05-20T15:30:00.000Z",
  "status": "CONFIRMED",
  "createdAt": "2026-05-18T15:55:00.000Z"
}
```

#### **Respuestas de Error Comunes**
* **400 Bad Request**: Datos de entrada inválidos (ej. UUIDs mal formados, fecha en el pasado o faltante).
* **409 Conflict**: El barbero ya tiene otra cita agendada en la fecha y hora seleccionadas (conflicto de horarios).
* **404 Not Found**: El `userId` o `barberId` no corresponden a ningún usuario registrado en la base de datos.

---

## 2. Modelo de Datos (PostgreSQL - Entity)

El modelo de datos de la cita (`Appointment`) está mapeado de la siguiente manera:

| Campo | Tipo de Datos | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| **id** | UUID (v4) | Primary Key, Generated | ID único de la cita. |
| **userId** | UUID (v4) | Foreign Key -> `User(id)` | Relación con el Cliente. |
| **barberId** | UUID (v4) | Foreign Key -> `User(id)` | Relación con el Barbero. |
| **date** | TIMESTAMP | Not Null | Fecha y hora programada de la cita. |
| **status** | VARCHAR | Default: `'CONFIRMED'` | Estado: `PENDING`, `CONFIRMED`, `CANCELLED`. |
| **createdAt**| TIMESTAMP | Default: `now()` | Fecha de creación del registro. |

---

## 3. Flujo del Proceso

El flujo de interacción entre el cliente (Frontend) y el servidor (Backend) sigue los siguientes pasos:

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente (Frontend)
    participant API as Backend (NestJS)
    database DB as Base de Datos (PostgreSQL)

    Cliente->>API: POST /appointments (userId, barberId, date)
    Note over API: ValidationPipe valida tipos y formato del DTO
    alt Datos inválidos (UUID incorrecto, fecha pasada)
        API-->>Cliente: Retorna 400 Bad Request
    end

    API->>DB: Consultar existencia de Cliente (userId) y Barbero (barberId)
    alt Cliente o Barbero no existen
        API-->>Cliente: Retorna 404 Not Found
    end

    API->>DB: Consultar citas del Barbero en esa fecha/hora
    alt Barbero ocupado (Conflicto de horario)
        API-->>Cliente: Retorna 409 Conflict
    end

    Note over API: Creación de la Entidad y estado por defecto 'CONFIRMED'
    API->>DB: Guardar nueva Cita (Appointment)
    DB-->>API: Confirmación de registro guardado
    API-->>Cliente: Retorna 201 Created (Datos de la cita)
    Note over Cliente: Muestra confirmación visual al usuario
```

---

## 4. Validaciones de Negocio Obligatorias

1. **Futura**: La fecha (`date`) debe ser posterior a la hora actual del servidor.
2. **Rol del Usuario**:
   - `userId` debe corresponder a un usuario con rol `CLIENT`.
   - `barberId` debe corresponder a un usuario con rol `BARBER`.
3. **Disponibilidad**: No se permiten citas duplicadas para el mismo barbero en el mismo intervalo de tiempo (por defecto las citas duran 30 minutos).
