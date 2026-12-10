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
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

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