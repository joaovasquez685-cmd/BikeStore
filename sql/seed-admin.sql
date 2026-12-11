-- ============================================================================
-- SEED: Crear usuario administrador manualmente
-- ============================================================================
-- Archivo: sql/seed-admin.sql
-- Propósito: Instrucciones SQL para crear un usuario admin con rol='admin'
-- ============================================================================

-- Nota importante sobre el hash bcrypt:
-- El hash $2a$10$77caFeDBMHVQ3iJECWcEFOR1EjDSPUYISjvaRwivZNpbmEkrvuEmi
-- corresponde a la contraseña 'admin123' (generado con bcrypt, coste 10).
-- Puedes verificar esta contraseña con cualquier herramienta bcrypt.

-- Instrucción para crear un administrador:
-- Reemplaza 'tu_correo@ejemplo.com' con el email deseado para el admin.
-- La contraseña por defecto es: admin123

INSERT INTO USUARIOS (nombre, correo, clave_hash, rol, activo, fecha_registro) VALUES
('Admin', 'admin@bikestore.com', '$2a$10$77caFeDBMHVQ3iJECWcEFOR1EjDSPUYISjvaRwivZNpbmEkrvuEmi', 'admin', TRUE, CURRENT_TIMESTAMP);

-- ---------------------------------------------------------------------------
-- Ejemplo alternativo con otro email:
-- ---------------------------------------------------------------------------
-- INSERT INTO USUARIOS (nombre, correo, clave_hash, rol, activo, fecha_registro) VALUES
-- ('Administrador', 'admin@miempresa.com', '$2a$10$77caFeDBMHVQ3iJECWcEFOR1EjDSPUYISjvaRwivZNpbmEkrvuEmi', 'admin', TRUE, CURRENT_TIMESTAMP);

-- ---------------------------------------------------------------------------
-- Notas:
-- - El rol 'admin' otorga permisos de administración completa en la aplicación.
-- - El hash bcrypt puede ser verificado con bibliotecas como bcryptjs o BCrypt.
-- - Si necesitas cambiar la contraseña, genera un nuevo hash bcrypt con la
--   herramienta de tu preferencia y actualiza el campo clave_hash.
-- ============================================================================