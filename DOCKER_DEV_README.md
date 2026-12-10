# Desarrollo con Docker - BikeStore
Este documento explica cómo ejecutar el proyecto en modo desarrollo usando Docker con hot-reload en tiempo real.

## Archivos creados para desarrollo

- **docker-compose.dev.yml** - Configuración alternativa para desarrollo
- **Dockerfile.frontend.dev** - Dockerfile del frontend con hot-reload
- **Dockerfile.backend.dev** - Dockerfile del backend con hot-reload
- **.env.dev** - Variables de entorno para desarrollo
- **start-dev.bat** - Script para iniciar en Windows
- **stop-dev.bat** - Script para detener en Windows

## Comandos

### Iniciar el entorno de desarrollo

**En Linux/Mac:**
```bash
docker compose -f docker-compose.dev.yml up --build
```

**En Windows (doble clic o CMD):**
```cmd
start-dev.bat
```

### Ejecutar en segundo plano

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

### Detener el entorno

```bash
docker compose -f docker-compose.dev.yml down
```

O en Windows:
```cmd
stop-dev.bat
```

### Ver logs en tiempo real

```bash
docker compose -f docker-compose.dev.yml logs -f
```

### Ver logs de un servicio específico

```bash
docker compose -f docker-compose.dev.yml logs -f frontend
docker compose -f docker-compose.dev.yml logs -f backend
```

## Puertos

- **Frontend (Vite Dev Server)**: http://localhost:5173
- **Backend (API)**: http://localhost:3000
- **Base de datos (MySQL)**: localhost:3306

## Cómo funciona el hot-reload

### Frontend
- Los cambios en `frontend/src/` se reflejan inmediatamente
- Vite servidor de desarrollo detecta los archivos modificados y recarga
- Los archivos en `frontend/public/` (favicon, etc.) también se actualizan
- Se usa polling (`usePolling: true` en vite.config.js) para compatibilidad con Docker Desktop en Windows

### Backend
- Nodemon detecta cambios en archivos `.js`
- El servidor se reinicia automáticamente al guardar cambios
- Nodemon es instalado como dependencia de desarrollo

### Base de datos
- La base de datos persiste en un volumen llamado `db_data`
- Los cambios en `sql/database.sql` solo se aplican al crear el contenedor por primera vez

## Decisiones de configuración Docker

### Imágenes base (`node:20` en todos los Dockerfiles)
Todos los Dockerfiles (prod y dev) usan `node:20`, no `node:20-alpine`.
En Docker Desktop para Windows, las imágenes alpine (glibc vs. musl y el
filesystem de WSL2) causan problemas de detección de cambios y de
compatibilidad de la capa de volúmenes. Usar `node:20` (Debian) da
compatibilidad confiable con el inotify/polling de Docker Desktop en Windows
y evita sorpresas en `npm ci` / nodemon. La diferencia de tamaño de imagen
no es relevante para este flujo.

### Volumen anónimo `/app/dist` eliminado en `docker-compose.dev.yml`
El servicio `frontend` en desarrollo monta `./frontend:/app` con Vite en
modo dev. Vite en modo dev **no escribe** en `/app/dist` (eso solo lo hace
`npm run build`, usado por el Dockerfile prod con nginx). El volumen
anónimo `- /app/dist` sobraba, y además Docker lo montaba por encima del
directorio, lo que podía ocultar el `dist/` local y generar confusión.
Se eliminó. El volumen global `volumes:` ahora solo declara `db_data`.

### Lockfiles (`package-lock.json`) son obligatorios en git
Los Dockerfiles copian `package*.json` y ejecutan `npm ci`, que **requiere**
un `package-lock.json` presente. Por eso:
- `frontend/package-lock.json` y `backend/package-lock.json` **están en git**
  (verificable con `git ls-files | findstr package-lock`). No hay que
  ignorarlos.
- El `.dockerignore` de raíz **NO** debe excluir `package-lock.json`,
  porque el build usa `context: .` y necesita el lockfile dentro del
  contexto para que `npm ci` funcione. (Se removió la línea que lo excluía.)

  Nota: `npm ci` **borra** el `node_modules` existente e instala desde el
  lockfile, garantizando exactamente las versiones fijadas. No generarás
  el lockfile dentro del contenedor.

### Consistencia de variables de entorno
| Variable | `.env.dev` | `compose.dev` | `compose.yml` (prod, default) |
|---|---|---|---|
| `DB_HOST` | `db` | `db` | `${DB_HOST:-db}` |
| `DB_NAME` | `bikestore` | `bikestore` | `${DB_NAME:-bikestore}` |
| `DB_USER` | `root` | `root` | `${DB_USER:-root}` |
| `DB_PASSWORD` | `password` | `password` | `${DB_PASSWORD:-password}` |
| `JWT_SECRET` | `changeme` | `changeme` | `${JWT_SECRET:-changeme}` |
| Puerto frontend | 5173 | `5173:5173` | `80:80` (nginx prod) |
| Puerto backend | 3000 | `3000:3000` | `3000:3000` |
| Puerto DB | 3306 | `3306:3306` | `3306:3306` |

Decisiones:
- `compose.dev.yml` **inline** los valores (no carga `.env.dev`). Es a
  propósito: el entorno dev es autocontenido y reproducible sin un archivo
  `.env`. `.env.dev` queda como referencia / plantilla. Si más adelante se
  quiere externalizar, basta con añadir `env_file: .env.dev` al servicio
  `backend` y eliminar los `environment:` duplicados.
- En prod, `compose.yml` usa `${VAR:-default}` para que pueda leer un
  archivo `.env` en el repo (lo crea `start-dev.bat` desde `.env.example`)
  y sobreponer valores. `JWT_SECRET` **debe** ser sobreescrito en prod
  (`changeme` solo es un default dev).
- `DB_NAME=bikestore` es idéntico en los tres sitios para que el volumen
  `db_data` y el init de `sql/database.sql` apunten a la misma base.

## Limitaciones conocidas de Docker Desktop en Windows

- **Volúmenes montados + filesystem**: el inotify no funciona sobre
  volúmenes compartidos en Windows, por eso se fuerza
  `CHOKIDAR_USEPOLLING=true` (frontend y backend) y `usePolling: true` en
  `vite.config.js`. El hot-reload va por polling, algo más lento que en
  Linux/Mac pero funcional.
- **Rendimiento**: `npm ci` y la compilación son más lentos al montar
  `node_modules` sobre la capa de volúmenes. Se usa `:cached` (no `:delegated`)
  para no romper el sync de escrituras.
- **Permisos**: en Windows los UID/GID no se aplican como en Linux; no es
  necesario `chown` en el flujo dev. El Dockerfile prod del backend crea
  `appuser` solo para el contenedor prod, no para el dev.
- **`strictPort: true`** en Vite: si el puerto 5173 está ocupado en el
  host, Vite no elegirá otro (evita que el HMR apunte a un puerto
  inesperado).
- **Primera ejecución**: el build puede tardar varios minutos (descarga de
  imágenes base + `npm ci` de frontend y backend).

## Notas importantes

1. **Requisitos previos**: Docker Desktop debe estar corriendo

2. **Primera ejecución**: Puede tardar unos minutos al instalar dependencias

3. **Volúmenes**:
   - `./frontend` se monta como volumen, por lo que los cambios locales son reflejados inmediatamente
   - `./backend` se monta como volumen
   - Se usa `:cached` para mejor rendimiento en Windows
   - `node_modules` se instalan dentro del contenedor

4. **Si ves errores de permisos en Linux/Mac**:
   ```bash
   sudo chown -R $(id -u):$(id -g) frontend/backend
   ```

5. **Si el hot-reload no funciona**:
   - Verifica que Docker Desktop esté corriendo
   - Reinicia los contenedores: `docker compose -f docker-compose.dev.yml restart`

6. **Para detener todo y limpiar**:
   ```bash
   docker compose -f docker-compose.dev.yml down -v
   ```
   Esto elimina los volúmenes (incluyendo la base de datos).

## Alternativa: Usar el docker-compose original

Para producción o pruebas sin hot-reload:

```bash
docker compose up --build
```

Accede a:
- Frontend: http://localhost
- Backend: http://api.localhost (requiere configuración DNS/Hosts)