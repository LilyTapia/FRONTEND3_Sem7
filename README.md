# Agencia de Viajes Oeste - Semana 7 (Formativa 5)

Proyecto de continuidad de Semana 6, actualizado en **Semana 7 / Formativa 5** para incorporar internacionalizacion, validaciones completas, carga diferida y mejoras de UX pedidas en pauta.

## Alcance Semana 7
- Internacionalizacion con `react-i18next` en **espanol e ingles** con cambio manual desde la cabecera.
- Mensajes localizados tambien en backend (API) usando `X-Language` y `Accept-Language`.
- Validaciones de formularios en frontend (`react-hook-form` + `yup`) y backend (reglas de negocio + estructura por campo).
- Manejo de errores por campo en API con formato:
  - `errors: [{ field, message }]`
- Manejo de fechas y zonas horarias:
  - Inputs `datetime-local` en hora local de usuario.
  - Conversion explicita a **UTC** al enviar.
  - Validacion backend de ISO 8601 con zona horaria y normalizacion a UTC.
- Optimizacion de carga:
  - `next/dynamic` para modulos de solicitudes.
  - Skeleton loader + espera simulada de 3s para el listado.


## Stack
- `frontend/`: Next.js 16 (App Router), React 19, TypeScript.
- `backend/`: Node.js + Express, JWT, bcrypt, rate limit.
- Persistencia mock: `backend/data/users.json` y `backend/data/travelRequests.json`.

## Funcionalidades principales
- Login local y OAuth GitHub.
- Registro de usuarios con rol `agente` o `cliente`.
- Zona protegida con sesion JWT.
- Modulo de solicitudes de viaje:
  - Registro (solo agente)
  - Listado y filtro por estado
  - Eliminacion multiple (solo agente)
  - Vista restringida para cliente (solo sus solicitudes)
- Identificador de solicitud correlativo y visible para agente.
- Validacion de RUT chileno (formato + digito verificador) en frontend y backend.

## Estructura de errores API por campo
Ejemplo de respuesta de validacion:

```json
{
  "message": "Correo del cliente no es valido.",
  "errors": [
    { "field": "clientEmail", "message": "Correo del cliente no es valido." }
  ]
}
```

Esto permite mapear errores directamente al input correspondiente en cada formulario.

## Internacionalizacion
- Frontend:
  - Cambio manual de idioma en la cabecera.
  - Textos UI, validaciones y formatos de fecha localizados.
- Backend:
  - Resolucion de idioma por headers (`X-Language` / `Accept-Language`).
  - Mensajes de autenticacion, validacion y negocio en ES/EN.

## Fechas y zona horaria
- El usuario ingresa fecha/hora con `datetime-local`.
- Frontend convierte a UTC (`toISOString`) antes de enviar.
- Backend valida que llegue con zona horaria y normaliza a UTC.
- El listado presenta fechas formateadas por locale (`es-CL` o `en-US`).

## Instalacion
Requisito: Node.js 18.18+ (recomendado 20).

```bash
npm install
```

## Variables de entorno
`backend/.env` (ejemplo):

```env
PORT=4000
JWT_SECRET=dev-secret-change-me
FRONTEND_URL=http://localhost:3000
GITHUB_CLIENT_ID=xxxx
GITHUB_CLIENT_SECRET=xxxx
GITHUB_CALLBACK_URL=http://localhost:4000/api/oauth/github/callback
```

Opcional frontend (`frontend/.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Ejecucion
Backend:

```bash
npm start -w backend
```

Frontend:

```bash
npm run dev -w frontend
```

Tambien disponible desde raiz:

```bash
npm run server
npm run dev
```

## Scripts utiles
- `npm run lint -w frontend`
- `npm run build -w frontend`
- `node --check backend/index.js`

## Endpoints principales
- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`
- `GET /api/travel-requests?status=`
- `POST /api/travel-requests` (solo agente)
- `PATCH /api/travel-requests/:id/status` (solo agente)
- `DELETE /api/travel-requests/:id` (solo agente)
- `GET /api/oauth/github/start`
- `GET /api/oauth/github/callback`

## Rutas frontend
- `/login`
- `/register`
- `/protected`
- `/solicitudes`
- `/oauth/callback`

## Nota
Para produccion: reemplazar persistencia en JSON por base de datos real, endurecer configuracion de JWT/CORS y separar catalogos i18n en archivos dedicados.
