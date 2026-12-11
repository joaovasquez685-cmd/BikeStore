const express = require('express');
const path = require('path');
const multer = require('multer');
const router = express.Router();
const fs = require('fs');
const productController = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middlewares/authMiddleware');
const { uploadProductoImagen } = require('../middlewares/uploadMiddleware');

// Asegurar que la carpeta uploads exista al cargar la ruta
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Ruta de subida de imagen - ANTES que /:id para evitar conflicto
router.post('/upload-imagen', verifyToken, requireRole('administrador'), (req, res, next) => {
  uploadProductoImagen(req, res, (err) => {
    if (err) {
      // Manejo de errores de multer
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'El archivo es demasiado grande. Tamaño máximo: 5 MB'
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            message: 'Solo se permite un archivo'
          });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: 'Campo de archivo inesperado. Usa el campo "imagen"'
          });
        }
      }
      // Error del filtro (tipo de archivo)
      return res.status(400).json({
        success: false,
        message: err.message || 'Error procesando el archivo'
      });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionó ningún archivo'
      });
    }
    // Éxito: devolver la URL pública del archivo
    res.json({
      success: true,
      data: {
        url: `/uploads/${req.file.filename}`
      }
    });
  });
});

// Rutas públicas
router.get('/', productController.listarProductos);
router.get('/categorias', productController.listarCategorias);
router.get('/:id', productController.obtenerProducto);

// Rutas administrativas
router.post('/', verifyToken, requireRole('administrador'), productController.crearProducto);
router.put('/:id', verifyToken, requireRole('administrador'), productController.actualizarProducto);
router.delete('/:id', verifyToken, requireRole('administrador'), productController.eliminarProducto);

module.exports = router;