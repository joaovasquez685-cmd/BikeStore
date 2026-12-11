const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Asegurar que la carpeta uploads exista
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer diskStorage con nombre único
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = file.originalname ? path.extname(file.originalname).toLowerCase() : '';
    const random = Math.random().toString(36).substring(2, 8);
    const filename = `producto-${Date.now()}-${random}${ext}`;
    cb(null, filename);
  }
});

// Filtro: solo imágenes
const fileFilter = (req, file, cb) => {
  const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (allowedMime.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen (jpeg, png, webp, gif, svg)'));
  }
};

// Límite de tamaño: 5 MB
const limits = {
  fileSize: 5 * 1024 * 1024,
  files: 1
};

const uploadProductoImagen = multer({
  storage,
  fileFilter,
  limits
}).single('imagen');

module.exports = { uploadProductoImagen, UPLOADS_DIR };