
CREATE TABLE IF NOT EXISTS solicitudes (
    id_solicitud INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT UNSIGNED NOT NULL,
    id_objeto INT UNSIGNED NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    cedula VARCHAR(10) NOT NULL,
    foto_cedula VARCHAR(255) NOT NULL,
    correo_institucional VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    lugar_perdida VARCHAR(150) NOT NULL,
    fecha_perdida DATE NOT NULL,
    estado ENUM(
        'pendiente',
        'aprobada',
        'rechazada',
        'entregada'
    ) NOT NULL DEFAULT 'pendiente',
    fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_objeto)
        REFERENCES objetos(id_objeto)
);