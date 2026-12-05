CREATE DATABASE IF NOT EXISTS espol_lost_found_test
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE espol_lost_found_test;

-- Usuarios ficticios para las pruebas
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL
);

-- Objetos ficticios para las pruebas
CREATE TABLE IF NOT EXISTS objetos (
    id_objeto INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL
);

INSERT IGNORE INTO usuarios (id_usuario, nombre)
VALUES
    (1, 'Estudiante de prueba 1'),
    (2, 'Estudiante de prueba 2');

INSERT IGNORE INTO objetos (id_objeto, nombre)
VALUES
    (1, 'Calculadora Casio'),
    (2, 'Mochila negra'),
    (3, 'Llaves con llavero');