-- Ejecutar en la misma base donde existen usuarios, objetos y solicitudes.
CREATE TABLE IF NOT EXISTS entregas (
    id_entrega INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_solicitud INT UNSIGNED NOT NULL UNIQUE,
    id_objeto INT UNSIGNED NOT NULL UNIQUE,
    receptor VARCHAR(150) NOT NULL,
    id_administrador INT UNSIGNED NOT NULL,
    fecha_entrega DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_solicitud) REFERENCES solicitudes(id_solicitud),
    FOREIGN KEY (id_objeto) REFERENCES objetos(id_objeto),
    FOREIGN KEY (id_administrador) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;
