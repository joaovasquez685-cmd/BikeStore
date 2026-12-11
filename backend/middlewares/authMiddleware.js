const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

exports.verifyToken = function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Token de acceso requerido'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};

// El JWT se firma con rol 'admin' (valor canonico en la BD, ver helpers/seed.js y
// authController), pero varias rutas piden requireRole('administrador'). Sin esta
// normalizacion, ['administrador'].includes('admin') es false y TODOS los endpoints
// admin responden 403. Ambos nombres se tratan como equivalentes.
const normalizarRol = rol => (rol === 'administrador' ? 'admin' : rol);

exports.requireRole = function requireRole(...allowedRoles) {
  const requeridos = allowedRoles.map(normalizarRol);

  return function(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    if (!requeridos.includes(normalizarRol(req.user.rol))) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a este recurso'
      });
    }

    next();
  };
};