# BikeStore - E-commerce de bicicletas

Proyecto full-stack para tienda de bicicletas con frontend React/Vite y backend Express/Node.js.

## 🚀 Tecnologías

- **Frontend**: React 19, Vite 8, CSS modular
- **Backend**: Express.js, MySQL, JWT
- **Base de datos**: MySQL 8.0
- **Despliegue**: Docker, Nginx

## 📁 Estructura del proyecto

```
BikeStore/
├── backend/           # API RESTful con Express
│   ├── app.js         # Punto de entrada
│   ├── controllers/   # Lógica de negocio
│   ├── routes/        # Definición de rutas
│   └── ...
├── frontend/          # Aplicación React
│   ├── src/           # Código fuente
│   ├── public/        # Archivos estáticos
│   └── vite.config.js
├── sql/              # Scripts de base de datos
├── docker-compose.yml
└── Dockerfile.*
```

## 🐳 Ejecutar con Docker

### Producción (construcción optimizada)

```bash
docker-compose up --build
```

### Desarrollo (con hot-reload)

```bash
docker-compose -f docker-compose.dev.yml up --build
```

O usa el script en Windows:
```cmd
start-dev.bat
```

### Detener los contenedores

```bash
docker-compose -f docker-compose.dev.yml down
```

## 🔧 Modo desarrollo local (sin Docker)

### Backend
```bash
cd backend
npm install  # Sólo la primera vez
npm run dev  # Usa node --watch (no requiere nodemon)
```

> **Nota:** El script `dev` utiliza `node --watch` (disponible desde Node.js 18.7), por lo que no necesitas instalar nodemon manualmente en Windows.

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Credenciales de desarrollo / Admin

El backend crea las cuentas de desarrollo automáticamente al arrancar, vía el
auto-seed de `backend/helpers/seed.js` (`checkAndCreateAdmin()`, llamado desde
`backend/app.js`). Es **idempotente**: si los usuarios ya existen, no hace nada.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@bikestore.com` | `admin123` |
| Cliente | `cliente@bikestore.com` | `cliente123` |

> Estas cuentas se crean solas al correr el backend (`npm run dev` o Docker).
> No es necesario crearlas a mano.

### Cómo crear otro admin

Hay dos vías para añadir **otro** administrador:

1. **Endpoint de API** — `POST /api/auth/register-admin`, enviando el header
   `x-secret-key` igual a la variable `JWT_SECRET` del backend:

   ```bash
   curl -X POST http://localhost:3000/api/auth/register-admin \
     -H "x-secret-key: <tu JWT_SECRET>" \
     -H "Content-Type: application/json" \
     -d '{"nombre":"Nuevo Admin","correo":"admin2@bikestore.com","clave":"otro123"}'
   ```

   - Body: `{ nombre, correo, clave }`.
   - Si `x-secret-key` no coincide con `JWT_SECRET` → `403`.
   - `JWT_SECRET` se define en `.env` (ver `.env.example`); **no se expone aquí**.

2. **SQL** — ejecutar el script [`sql/seed-admin.sql`](sql/seed-admin.sql),
   que hace un `INSERT` en `USUARIOS` con el hash bcrypt de `admin123` y rol
   `'admin'`. Ajusta el correo al email deseado antes de ejecutarlo.

> El rol `'admin'` otorga acceso completo al panel. El middleware de
> autorización normaliza el alias `'administrador'` a `'admin'`, de modo que
> los endpoints protegidos por rol funcionan con el valor `'admin'` del JWT.

### ⚠️ Advertencia

Son credenciales **solo para desarrollo**. Para producción:

- No uses el auto-seed (o crea los administradores con credenciales propias).
- Cambia `admin123` / `cliente123` y define un `JWT_SECRET` fuerte en `.env`.

### Distinción: admin de desarrollo vs. admin demo del frontend

- **Admin real (backend)**: `admin@bikestore.com` — vive en la base de datos
  MySQL y se crea con el auto-seed. Es el que usa el panel completo contra la API.
- **Admin demo (frontend local)**: `admin@veloce.com` — existe **solo** en el
  modo local del frontend (persistencia por `localStorage`, sin backend). No es
  la misma cuenta. Ver [`frontend/README.md`](frontend/README.md) para el
  modo demo.

## 🌐 Puertos

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 (dev) o http://localhost (prod) |
| Backend API | http://localhost:3000 |
| MySQL | localhost:3306 |

## 📚 API Endpoints

- `GET /` - Información básica de la API
- `GET /api/health` - Estado de salud de la API
- `POST /api/auth/login` - Autenticación
- `GET /api/productos` - Lista de productos
- `* más endpoints en backend/routes/`

## ⚙️ Configuración

### Variables de entorno

Copia `.env.example` a `.env` y ajusta los valores:

```bash
cp .env.example .env
```

### Desarrollo

Para desarrollo, usa `.env.dev` o exporta las variables necesarias.

## 📖 Documentación adicional

- [DOCKER_DEV_README.md](./DOCKER_DEV_README.md) - Guía detallada de desarrollo con Docker

## 🤝 Autor

Co-Authored-By: Claude Code <noreply@anthropic.com>