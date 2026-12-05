<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Steven Avelino
 * Componente: Modelo de solicitudes
 * Avance 1: Backend
 *
 * Permite registrar solicitudes de recuperacion
 * y consultar las solicitudes de un estudiante.
 */

// Importar la conexion compartida del proyecto
require_once __DIR__ . "/../config/database.php";

class Solicitud {

    // Almacena la conexion a la base de datos
    private $conexion;

    // Establecer la conexion al crear el objeto
    public function __construct() {
        $this->conexion = conectarBD();
    }

    // ESCRITURA: Registrar una solicitud de recuperacion
    public function crear($datos) {

        // Consulta para insertar los datos de la solicitud
        $sql = "INSERT INTO solicitudes (
                    id_usuario,
                    id_objeto,
                    nombre_completo,
                    cedula,
                    foto_cedula,
                    correo_institucional,
                    descripcion,
                    lugar_perdida,
                    fecha_perdida
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

        // Preparar la consulta para evitar inyecciones SQL
        $stmt = $this->conexion->prepare($sql);

        // Ejecutar la consulta con los datos recibidos
        $stmt->execute([
            $datos["id_usuario"],
            $datos["id_objeto"],
            $datos["nombre_completo"],
            $datos["cedula"],
            $datos["foto_cedula"],
            $datos["correo_institucional"],
            $datos["descripcion"],
            $datos["lugar_perdida"],
            $datos["fecha_perdida"]
        ]);

        // Retornar el ID de la solicitud registrada
        return $this->conexion->lastInsertId();
    }

    // LECTURA: Consultar las solicitudes de un estudiante
    public function consultar($id_usuario) {

        // Obtener las solicitudes y el nombre del objeto
        $sql = "SELECT
                    s.id_solicitud,
                    s.id_objeto,
                    o.nombre AS objeto,
                    s.estado,
                    s.fecha_solicitud
                FROM solicitudes s
                INNER JOIN objetos o
                    ON s.id_objeto = o.id_objeto
                WHERE s.id_usuario = ?
                ORDER BY s.fecha_solicitud DESC";

        // Preparar y ejecutar la consulta por usuario
        $stmt = $this->conexion->prepare($sql);
        $stmt->execute([$id_usuario]);

        // Retornar las solicitudes como arreglo asociativo
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}