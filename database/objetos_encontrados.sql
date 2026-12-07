-- Proyecto: ESPOL Lost & Found
-- Responsable: Geovanny Diaz
-- Tabla de objetos encontrados publicados por el administrador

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

    -- Indices para acelerar los filtros de busqueda
    INDEX idx_objetos_categoria (categoria),
    INDEX idx_objetos_lugar (lugar_encontrado),
    INDEX idx_objetos_fecha (fecha_encontrado),

    FOREIGN KEY (id_administrador)
        REFERENCES usuarios(id_usuario)
);
