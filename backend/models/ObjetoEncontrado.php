<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Geovanny Diaz
 * Componente: Modelo de objetos encontrados
 * Avance 1: Backend
 *
 * Permite registrar objetos encontrados
 * y consultar los objetos disponibles con filtros.
 */

// Importar la conexion compartida del proyecto
require_once __DIR__ . "/../config/database.php";

class ObjetoEncontrado {

    // Almacena la conexion a la base de datos
    private $conexion;

    // Establecer la conexion al crear el objeto
    public function __construct() {
        $this->conexion = conectarBD();
    }

    // ESCRITURA: Registrar un objeto encontrado
    public function crear($datos) {

        // Consulta para insertar los datos del objeto
        $sql = "INSERT INTO objetos (
                    id_administrador,
                    nombre,
                    descripcion,
                    categoria,
                    lugar_encontrado,
                    fecha_encontrado,
                    foto
                ) VALUES (?, ?, ?, ?, ?, ?, ?)";

        // Preparar la consulta para evitar inyecciones SQL
        $stmt = $this->conexion->prepare($sql);

        // Ejecutar la consulta con los datos recibidos
        $stmt->execute([
            $datos["id_administrador"],
            $datos["nombre"],
            $datos["descripcion"],
            $datos["categoria"],
            $datos["lugar_encontrado"],
            $datos["fecha_encontrado"],
            $datos["foto"]
        ]);

        // Retornar el ID del objeto registrado
        return $this->conexion->lastInsertId();
    }

    // LECTURA: Consultar objetos disponibles (con filtros opcionales)
    public function consultar($filtros) {

        // Solo se muestran los objetos que aun no fueron entregados
        $sql = "SELECT
                    id_objeto,
                    nombre,
                    descripcion,
                    categoria,
                    lugar_encontrado,
                    fecha_encontrado,
                    foto
                FROM objetos
                WHERE estado = 'disponible'";

        $parametros = [];

        // Filtrar por categoria
        if (isset($filtros["categoria"])) {
            $sql .= " AND categoria = ?";
            $parametros[] = $filtros["categoria"];
        }

        // Filtrar por lugar (coincidencia parcial)
        if (isset($filtros["lugar"])) {

            // Escapar los comodines para buscar el texto literal
            $lugar = addcslashes($filtros["lugar"], "\\%_");

            $sql .= " AND lugar_encontrado LIKE ?";
            $parametros[] = "%" . $lugar . "%";
        }

        // Filtrar por fecha
        if (isset($filtros["fecha"])) {
            $sql .= " AND fecha_encontrado = ?";
            $parametros[] = $filtros["fecha"];
        }

        // Mostrar primero los objetos mas recientes
        $sql .= " ORDER BY fecha_encontrado DESC, id_objeto DESC";

        // Preparar y ejecutar la consulta con los filtros
        $stmt = $this->conexion->prepare($sql);
        $stmt->execute($parametros);

        // Retornar los objetos como arreglo asociativo
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
