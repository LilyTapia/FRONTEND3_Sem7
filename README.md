# Agencia de Viajes Oeste – Semana 5 (Next.js SSR)

Aplicación formativa que renderiza desde el servidor con **Next.js**, autenticación local y GitHub, y gestión de solicitudes de viaje con backend Express + mocks en disco.

## Requerimientos cumplidos
- Renderizado en servidor con Next.js (app router) y UI del portal (login, registro, zona protegida, solicitudes de viaje).
- Backend en Node/Express con endpoints de auth y `travel-requests` usando archivos JSON como mock (sin DB).
- Formulario de solicitudes con validaciones (Yup + validación en backend) y campos: ID correlativo, DNI, nombre cliente, email, origen, destino, tipo de viaje, fechas salida/regreso, fecha de registro (server), estado (pendiente/en_proceso/finalizada), notas opcional.
- Listado de solicitudes y filtro por estado.
- Autenticación local y OAuth GitHub; token almacenado en navegador.

## Estructura
- `frontend/`: Next.js 16 (app router) + React 19.
- `backend/`: Express, JWT, bcrypt, mocks en `backend/data/*.json`.

## Instalación
Requisito: Node.js 18.18+ (recomendado 20).
```bash
npm install
```

## Variables de entorno
`backend/.env` (ejemplo):
```
PORT=4000
JWT_SECRET=dev-secret-change-me
FRONTEND_URL=http://localhost:3000
GITHUB_CLIENT_ID=xxxx
GITHUB_CLIENT_SECRET=xxxx
GITHUB_CALLBACK_URL=http://localhost:4000/api/oauth/github/callback
```

Opcional frontend (`frontend/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Ejecución
Backend (puerto 4000):
```bash
npm start -w backend
```
Frontend (puerto 3000):
```bash
npm run dev -w frontend
```

## Endpoints principales (backend)
- `POST /api/register` — registro local.
- `POST /api/login` — login local.
- `POST /api/logout`
- `GET /api/travel-requests?status=` — listar (con filtro opcional).
- `POST /api/travel-requests` — crear solicitud.
- `PATCH /api/travel-requests/:id/status` — actualizar estado.
- `GET /api/oauth/github/start` y `/api/oauth/github/callback` — flujo GitHub.

## Vistas (Next)
- `/login` — login local y botón “Iniciar sesión con GitHub”.
- `/register` — registro con validación de contraseña fuerte.
- `/protected` — dashboard protegido con datos de sesión.
- `/solicitudes` — formulario + listado y filtro de solicitudes.

## Notas
- Datos se guardan en `backend/data/users.json` y `backend/data/travelRequests.json`.
- Lint: `npm run lint -w frontend`.
- Para producción, reemplazar mocks por DB real y JWT_SECRET seguro.
