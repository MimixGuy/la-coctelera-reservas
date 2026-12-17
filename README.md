# La Coctelera · Sistema de turnos y reservas

API backend para gestionar los **servicios** de una barra de cócteles para eventos (barra móvil, bartenders por horas, clases y catas, extras) y las **reservas** de los clientes.

Entrega final de **Programación Backend I** (Coderhouse) · Alumno: Burai Vasy Adrian.

## Funcionalidades

- CRUD completo de servicios.
- Reservas que guardan solo la **referencia** de cada servicio (`ObjectId`) y su `quantity`, nunca el objeto completo.
- Asociar, cambiar la cantidad y quitar servicios de una reserva.
- `GET /api/services` con **filtros, paginación y ordenamiento** por query params.
- Consulta de reservas con los datos completos de los servicios mediante **populate** (con subtotales y total).
- Validación de params, query y body con **Zod** antes de llegar a la base de datos.
- Vistas con **Handlebars**: catálogo paginado con filtros, listado y detalle de reservas.
- **Tiempo real con Socket.io**: altas, bajas y cambios de disponibilidad de servicios sin recargar la página.

## Tecnologías

Node.js 20+, Express 5, MongoDB Atlas, Mongoose 9, mongoose-paginate-v2, Zod 4, express-handlebars, Socket.io y dotenv.

## Arquitectura en capas

```
routes → controllers → services → repositories → DAO → models
```

```
src/
├── config/          env.js (variables de entorno validadas con Zod) · db.js (conexión a Atlas)
├── models/          Esquemas de Mongoose (Service, Reservation)
├── dao/             Acceso a datos: único lugar que usa Mongoose
├── repositories/    Lo que pide la capa de negocio, sin saber qué base hay detrás
├── services/        Lógica de negocio y reglas (disponibilidad, totales, conflictos)
├── controllers/     Leen la petición validada, llaman a services y responden
├── routes/          Endpoints de la API y de las vistas
├── validators/      Esquemas de Zod
├── middlewares/     validate (Zod) y manejo centralizado de errores
├── sockets/         Socket.io (servicios en tiempo real)
├── views/           Plantillas de Handlebars
├── public/          CSS y JavaScript del navegador
├── seed/            Datos de ejemplo
├── app.js           Configuración de Express
└── server.js        Arranque: base de datos, HTTP y Socket.io
```

## Puesta en marcha

```bash
git clone https://github.com/MimixGuy/la-coctelera-reservas.git
cd la-coctelera-reservas
npm install
cp .env.example .env      # y completar MONGO_URL con la cadena de conexión de Atlas
npm run seed              # opcional: carga 12 servicios y 1 reserva de ejemplo
npm run dev               # o npm start
```

El servidor queda en `http://localhost:8080`.

### Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (por defecto 8080) |
| `MONGO_URL` | Cadena de conexión de MongoDB Atlas (`mongodb+srv://...`) |

El archivo `.env` no se sube al repositorio; el modelo está en `.env.example`.

## API

Todas las respuestas tienen la forma `{ "status": "success", "payload": ... }` o, si hay un error, `{ "status": "error", "error": "mensaje", "details": [...] }`.

### Servicios · `/api/services`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/services` | Listado con filtros, paginación y orden |
| GET | `/api/services/:sid` | Un servicio |
| POST | `/api/services` | Crear un servicio |
| PUT | `/api/services/:sid` | Actualizar uno o varios campos |
| DELETE | `/api/services/:sid` | Borrar (solo si no está en ninguna reserva) |

Query params de `GET /api/services`:

| Param | Valores | Por defecto |
|---|---|---|
| `limit` | 1 a 50 | 10 |
| `page` | 1, 2, 3… | 1 |
| `sort` | `asc` / `desc` | sin ordenar (por nombre) |
| `sortBy` | `price`, `title`, `durationMinutes`, `createdAt` | `price` |
| `category` | `barra`, `personal`, `formacion`, `extras` | todas |
| `available` | `true` / `false` | todos |
| `minPrice`, `maxPrice` | números | sin límite |
| `search` | texto (busca en el nombre) | — |

Ejemplo: `GET /api/services?category=formacion&available=true&sort=asc&limit=5&page=1`

```json
{
  "status": "success",
  "payload": [ { "_id": "...", "title": "Cata de gin (por persona)", "price": 38, "...": "..." } ],
  "totalDocs": 3,
  "limit": 5,
  "totalPages": 1,
  "prevPage": null,
  "nextPage": null,
  "page": 1,
  "hasPrevPage": false,
  "hasNextPage": false,
  "prevLink": null,
  "nextLink": null
}
```

Cuerpo para crear un servicio:

```json
{
  "title": "Cata de ron (por persona)",
  "code": "CATA-RON",
  "category": "formacion",
  "price": 40,
  "durationMinutes": 90,
  "description": "Cata guiada de cinco rones del Caribe.",
  "available": true
}
```

### Reservas · `/api/reservations`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/reservations` | Listado paginado con servicios populados (`limit`, `page`, `status`) |
| POST | `/api/reservations` | Crear una reserva |
| GET | `/api/reservations/:rid` | Una reserva con sus servicios populados, subtotales y total |
| PUT | `/api/reservations/:rid` | Actualizar cliente, fecha, estado, notas o la lista de servicios |
| DELETE | `/api/reservations/:rid` | Borrar la reserva |
| POST | `/api/reservations/:rid/services/:sid` | Asociar un servicio (`{ "quantity": 2 }`, por defecto 1; si ya estaba, suma) |
| PUT | `/api/reservations/:rid/services/:sid` | Cambiar la cantidad (`{ "quantity": 5 }`) |
| DELETE | `/api/reservations/:rid/services/:sid` | Quitar el servicio de la reserva |

Cuerpo para crear una reserva:

```json
{
  "customer": { "name": "Ana López", "email": "ana@example.com", "phone": "+43 660 1234567" },
  "date": "2027-03-20T19:00:00.000Z",
  "services": [
    { "service": "<id del servicio>", "quantity": 1 },
    { "service": "<id del servicio>", "quantity": 4 }
  ],
  "notes": "Cumpleaños, 40 invitados"
}
```

En la base de datos cada línea queda así: `{ "service": ObjectId("..."), "quantity": 4 }`.

### Errores de validación

```json
{
  "status": "error",
  "error": "Datos no válidos",
  "details": [ { "field": "price", "message": "Demasiado pequeño: se esperaba que número fuera >0" } ]
}
```

## Reglas de negocio

- El código de un servicio es único (409 si se repite).
- Solo se reservan servicios que existen y están disponibles.
- La fecha de una reserva tiene que ser futura.
- Si el mismo servicio llega dos veces, se suma en una sola línea; como máximo 100 unidades por servicio.
- Una reserva cancelada no se puede modificar.
- Un servicio que está en alguna reserva no se borra: se marca como no disponible.

## Vistas (Handlebars)

| Ruta | Qué muestra |
|---|---|
| `/services` | Catálogo con filtros, orden por precio y paginación |
| `/realtimeservices` | Servicios en tiempo real con Socket.io |
| `/reservations` | Reservas con su total, filtrables por estado |
| `/reservations/:rid` | Detalle de una reserva con subtotales y total |

## Tiempo real (Socket.io)

En `/realtimeservices` se pueden crear servicios, cambiar su disponibilidad y borrarlos; todos los navegadores abiertos ven el cambio al instante. Los cambios hechos por la API REST también se envían en vivo.

| Evento | Sentido | Datos |
|---|---|---|
| `services:list` | servidor → clientes | Lista actualizada de servicios |
| `service:create` | cliente → servidor | Datos del servicio (validados con el mismo esquema de Zod) |
| `service:toggle` | cliente → servidor | ID del servicio |
| `service:delete` | cliente → servidor | ID del servicio |
