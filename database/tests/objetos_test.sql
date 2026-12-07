-- Base de datos de pruebas para objetos encontrados.

CREATE DATABASE IF NOT EXISTS espol_lost_found_test
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE espol_lost_found_test;

-- Usuarios ficticios (misma definicion que solicitudes_test.sql)
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL
);

-- El usuario 3 representa a las autoridades de ESPOL
-- (usuario administrador de prueba, segun el alcance del proyecto)
INSERT IGNORE INTO usuarios (id_usuario, nombre)
VALUES
    (1, 'Estudiante de prueba 1'),
    (2, 'Estudiante de prueba 2'),
    (3, 'Administrador de prueba');

-- Tabla real de objetos encontrados
CREATE TABLE IF NOT EXISTS objetos (
    id_objeto INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_administrador INT UNSIGNED NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    lugar_encontrado VARCHAR(150) NOT NULL,
    fecha_encontrado DATE NOT NULL,
    foto VARCHAR(255) NOT NULL,
    estado ENUM(
        'disponible',
        'entregado'
    ) NOT NULL DEFAULT 'disponible',
    fecha_publicacion DATETIME DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_objetos_categoria (categoria),
    INDEX idx_objetos_lugar (lugar_encontrado),
    INDEX idx_objetos_fecha (fecha_encontrado),

    FOREIGN KEY (id_administrador)
        REFERENCES usuarios(id_usuario)
);

-- Objetos ficticios publicados por el administrador de prueba (id 3)
INSERT IGNORE INTO objetos (
    id_objeto, id_administrador, nombre, descripcion,
    categoria, lugar_encontrado, fecha_encontrado, foto, estado
) VALUES
    (1, 3, 'Calculadora Casio',
     'Calculadora cientifica Casio fx-991 con funda gris',
     'electronicos', 'Biblioteca FIEC', '2026-11-20',
     'prueba1.jpg', 'disponible'),
    (2, 3, 'Mochila negra',
     'Mochila negra con un llavero rojo en el cierre',
     'accesorios', 'Aula 14 FIEC', '2026-11-22',
     'prueba2.jpg', 'disponible'),
    (3, 3, 'Llaves con llavero',
     'Tres llaves con llavero azul de ESPOL',
     'llaves', 'Biblioteca FIEC', '2026-11-22',
     'prueba3.jpg', 'disponible'),
    (4, 3, 'Cedula extraviada',
     'Cedula de identidad encontrada en el bar',
     'documentos', 'Bar FIMCP', '2026-11-25',
     'prueba4.jpg', 'entregado');
