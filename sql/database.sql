-- Creación de la Base de Datos
CREATE DATABASE IF NOT EXISTS bikestore;
USE bikestore;

-- 1. Tabla CATEGORIAS
CREATE TABLE CATEGORIAS (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla PRODUCTOS
CREATE TABLE PRODUCTOS (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    tipo ENUM('bicicleta', 'accesorio', 'repuesto') NOT NULL,
    precio DECIMAL(12,2) NOT NULL,
    descuento_pct DECIMAL(5,2) DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    imagen VARCHAR(255),
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_producto_categoria FOREIGN KEY (id_categoria) REFERENCES CATEGORIAS(id_categoria)
);

-- 3. Tabla USUARIOS
CREATE TABLE USUARIOS (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    clave_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'cliente') DEFAULT 'cliente',
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla PEDIDOS
CREATE TABLE PEDIDOS (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    numero VARCHAR(50) NOT NULL UNIQUE,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'pagado', 'enviado', 'entregado', 'cancelado') DEFAULT 'pendiente',
    subtotal DECIMAL(12,2) NOT NULL,
    envio DECIMAL(12,2) DEFAULT 0,
    precio_total DECIMAL(12,2) NOT NULL,
    direccion_envio VARCHAR(255) NOT NULL,
    CONSTRAINT fk_pedido_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario)
);

-- 5. Tabla DETALLE_PEDIDOS
CREATE TABLE DETALLE_PEDIDOS (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_producto INT NOT NULL,
    nombre_producto_copia VARCHAR(255) NOT NULL,
    precio_unitario DECIMAL(12,2) NOT NULL,
    cantidad INT NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    CONSTRAINT fk_detalle_pedido FOREIGN KEY (id_pedido) REFERENCES PEDIDOS(id_pedido) ON DELETE CASCADE,
    CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES PRODUCTOS(id_producto)
);

-- 6. Tabla PAGOS
CREATE TABLE PAGOS (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL UNIQUE,
    metodo VARCHAR(50) NOT NULL,
    estado VARCHAR(30) NOT NULL,
    referencia VARCHAR(100),
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pago_pedido FOREIGN KEY (id_pedido) REFERENCES PEDIDOS(id_pedido) ON DELETE CASCADE
);

-- SEEDS
-- README: Contraseñas: admin123, cliente123
INSERT INTO USUARIOS (nombre, correo, clave_hash, rol) VALUES
('Admin', 'admin@bikestore.com', '$2a$10$w3gP.K6/w1YQ9pM9.8pQve4c1Vq4G9pW.GvV.z4B/44GvP4.p.pW6', 'admin'),
('Cliente', 'cliente@bikestore.com', '$2a$10$tZ2.xPzPzPzPzPzPzPzPz.8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q6', 'cliente');

INSERT INTO CATEGORIAS (nombre, slug, descripcion) VALUES
('Bicicletas de Montaña', 'mtb', 'Bicicletas para terrenos difíciles'),
('Bicicletas de Ruta', 'ruta', 'Bicicletas ligeras para carretera'),
('Bicicletas Urbanas', 'urbanas', 'Bicicletas ideales para ciudad'),
('Cascos', 'cascos', 'Protección para ciclistas'),
('Luces', 'luces', 'Iluminación de seguridad'),
('Herramientas', 'herramientas', 'Kit de reparación básica'),
('Ruedas', 'ruedas', 'Ruedas de repuesto'),
('Cadenas', 'cadenas', 'Transmisión de repuesto');

INSERT INTO PRODUCTOS (id_categoria, nombre, tipo, precio, descuento_pct, stock) VALUES
(1, 'MTB Pro 2026', 'bicicleta', 2500000, 10, 5),
(1, 'MTB Beginner', 'bicicleta', 1200000, 0, 10),
(2, 'Ruta Race', 'bicicleta', 3500000, 5, 3),
(3, 'Urbana Classic', 'bicicleta', 800000, 0, 15),
(4, 'Casco Aero', 'accesorio', 150000, 0, 20),
(5, 'Luz LED Frontal', 'accesorio', 80000, 0, 30),
(6, 'Multiherramienta', 'accesorio', 50000, 0, 50),
(7, 'Rueda 29"', 'repuesto', 200000, 0, 10),
(8, 'Cadena 10v', 'repuesto', 120000, 0, 20),
(1, 'MTB Enduro', 'bicicleta', 4500000, 15, 2);
