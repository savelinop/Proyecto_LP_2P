<?php

require_once __DIR__ . "/../models/GestionSolicitud.php";

class GestionSolicitudController {
    private const ESTADOS = ["pendiente", "aprobada", "rechazada", "entregada"];
    private GestionSolicitud $modelo;

    public function __construct() {
        $this->modelo = new GestionSolicitud();
    }

    public function consultar(array $consulta): array {
        $recurso = $consulta["recurso"] ?? "solicitudes";
        if ($recurso === "entregas") {
            return $this->modelo->historial();
        }
        if ($recurso !== "solicitudes") {
            throw new InvalidArgumentException("Recurso incorrecto");
        }

        $estado = $consulta["estado"] ?? null;
        if ($estado !== null && !in_array($estado, self::ESTADOS, true)) {
            throw new InvalidArgumentException("Estado incorrecto");
        }
        $id = isset($consulta["id_solicitud"]) ? $this->id($consulta["id_solicitud"]) : null;
        if ($id !== null && $estado !== null) {
            throw new InvalidArgumentException("Use id_solicitud o estado");
        }
        return $this->modelo->solicitudes($id, $estado);
    }

    public function actualizar(string $cuerpo): array {
        $datos = json_decode($cuerpo);
        if (!$datos instanceof stdClass) {
            throw new InvalidArgumentException("Se requiere un objeto JSON valido");
        }
        $id = $this->id($datos->id_solicitud ?? null);
        $estado = $datos->estado ?? null;
        if (!in_array($estado, ["aprobada", "rechazada", "entregada"], true)) {
            throw new InvalidArgumentException("Estado de destino incorrecto");
        }

        $cedula = null;
        if ($estado === "entregada") {
            $cedula = $datos->cedula ?? null;
            if (!is_string($cedula) || !preg_match('/\A[0-9]{10}\z/', $cedula)) {
                throw new InvalidArgumentException("La cedula debe contener 10 digitos");
            }
        }
        return $this->modelo->actualizar($id, $estado, $cedula);
    }

    private function id($valor): int {
        if ((!is_int($valor) && !is_string($valor)) ||
            !($id = filter_var($valor, FILTER_VALIDATE_INT, [
                "options" => ["min_range" => 1, "max_range" => 4294967295]
            ]))) {
            throw new InvalidArgumentException("ID de solicitud incorrecto");
        }
        return $id;
    }
}
