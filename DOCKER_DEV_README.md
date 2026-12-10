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
docker-compose -f docker-compose.dev.yml up --build
```

**En Windows (doble clic o CMD):**
```cmd
start-dev.bat
```

### Ejecutar en segundo plano

```bash
docker-compose -f docker-compose.dev.yml up -d --build
```

### Detener el entorno

```bash
docker-compose -f docker-compose.dev.yml down
```

O en Windows:
```cmd
stop-dev.bat
```

### Ver logs en tiempo real

```bash
docker-compose -f docker-compose.dev.yml logs -f
```

### Ver logs de un servicio específico

```bash
docker-compose -f docker-compose.dev.yml logs -f frontend
docker-compose -f docker-compose.dev.yml logs -f backend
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
   - Reinicia los contenedores: `docker-compose -f docker-compose.dev.yml restart`

6. **Para detener todo y limpiar**:
   ```bash
   docker-compose -f docker-compose.dev.yml down -v
   ```
   Esto elimina los volúmenes (incluyendo la base de datos).

## Alternativa: Usar el docker-compose original

Para producción o pruebas sin hot-reload:

```bash
docker-compose up --build
```

Accede a:
- Frontend: http://localhost
- Backend: http://api.localhost (requiere configuración DNS/Hosts)