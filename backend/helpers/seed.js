const bcrypt = require('bcryptjs');
const pool = require('../config/db');

/**
 * Auto-seed: Crea usuarios por defecto al iniciar la aplicación
 * Solo se ejecuta si no existen (idempotente)
 */

// Credenciales predefinidas para entorno de desarrollo
const ADMIN_CREDENTIALS = {
  nombre: 'Admin BikeStore',
  correo: 'admin@bikestore.com',
  clave: 'admin123',
  rol: 'admin'
};

const CLIENTE_CREDENTIALS = {
  nombre: 'Cliente BikeStore',
  correo: 'cliente@bikestore.com',
  clave: 'cliente123',
  rol: 'cliente'
};

/**
 * Verifica si un usuario con el correo dado existe
 * @param {string} correo - Email del usuario
 * @returns {Promise<boolean>} - true si existe
 */
const usuarioExiste = async (correo) => {
  const [rows] = await pool.query(
    'SELECT id_usuario FROM USUARIOS WHERE correo = ? LIMIT 1',
    [correo]
  );
  return rows.length > 0;
};

/**
 * Crea un usuario en la base de datos
 * @param {Object} userData - Objeto con nombre, correo, clave_hash, rol
 * @returns {Promise<Object>} - Usuario creado
 */
const crearUsuario = async (userData) => {
  const { nombre, correo, clave_hash, rol } = userData;
  const [result] = await pool.query(
    'INSERT INTO USUARIOS (nombre, correo, clave_hash, rol, activo) VALUES (?, ?, ?, ?, true)',
    [nombre, correo, clave_hash, rol]
  );
  return {
    id_usuario: result.insertId,
    nombre,
    correo,
    rol
  };
};

/**
 * Función principal de auto-seed
 * Verifica y crea admin y cliente de prueba si no existen
 */
const checkAndCreateAdmin = async () => {
  console.log('\n🚀 Iniciando auto-seed de usuarios de desarrollo...');
  console.log('=' .repeat(50));

  const saltRounds = 10;

  try {
    // Crear admin si no existe
    if (await usuarioExiste(ADMIN_CREDENTIALS.correo)) {
      console.log(`✅ Admin ya existe: ${ADMIN_CREDENTIALS.correo}`);
    } else {
      const adminHash = await bcrypt.hash(ADMIN_CREDENTIALS.clave, saltRounds);
      const admin = await crearUsuario({
        ...ADMIN_CREDENTIALS,
        clave_hash: adminHash
      });
      console.log(`✅ Admin creado exitosamente:`);
      console.log(`   - ID: ${admin.id_usuario}`);
      console.log(`   - Nombre: ${admin.nombre}`);
      console.log(`   - Email: ${admin.correo}`);
      console.log(`   - Rol: ${admin.rol}`);
      console.log(`   - Clave: ${ADMIN_CREDENTIALS.clave}`);
    }

    // Crear cliente si no existe
    if (await usuarioExiste(CLIENTE_CREDENTIALS.correo)) {
      console.log(`✅ Cliente ya existe: ${CLIENTE_CREDENTIALS.correo}`);
    } else {
      const clienteHash = await bcrypt.hash(CLIENTE_CREDENTIALS.clave, saltRounds);
      const cliente = await crearUsuario({
        ...CLIENTE_CREDENTIALS,
        clave_hash: clienteHash
      });
      console.log(`✅ Cliente creado exitosamente:`);
      console.log(`   - ID: ${cliente.id_usuario}`);
      console.log(`   - Nombre: ${cliente.nombre}`);
      console.log(`   - Email: ${cliente.correo}`);
      console.log(`   - Rol: ${cliente.rol}`);
      console.log(`   - Clave: ${CLIENTE_CREDENTIALS.clave}`);
    }

    console.log('=' .repeat(50));
    console.log('✅ Auto-seed completado\n');

    return { success: true };
  } catch (error) {
    console.error('❌ Error en auto-seed:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  checkAndCreateAdmin,
  ADMIN_CREDENTIALS,
  CLIENTE_CREDENTIALS
};