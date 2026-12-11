const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rutas públicas
router.post('/register', authController.register);
router.post('/registro', authController.register);
router.post('/login', authController.login);
router.post('/recover-password', authController.recoverPassword);

// Ruta para registrar administrador (requiere clave secreta)
router.post('/register-admin', authController.registerAdmin);

module.exports = router;