-- Base de datos de pruebas para solicitudes de recuperacion.
-- IMPORTANTE: ejecutar primero objetos_test.sql, que crea la tabla
-- "objetos" real con los objetos de prueba (ids 1 a 4) que usan
-- las solicitudes.

CREATE DATABASE IF NOT EXISTS espol_lost_found_test
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE espol_lost_found_test;

-- Usuarios ficticios para las pruebas
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL
);

INSERT IGNORE INTO usuarios (id_usuario, nombre)
VALUES
    (1, 'Estudiante de prueba 1'),
    (2, 'Estudiante de prueba 2');
