<?php

require_once __DIR__ . "/../config/database.php";

class GestionSolicitud {
    private PDO $conexion;

    public function __construct() {
        $this->conexion = conectarBD();
    }

    public function solicitudes(?int $id, ?string $estado): array {
        $sql = "SELECT s.id_solicitud, s.id_objeto, o.nombre AS objeto,
                       o.descripcion AS descripcion_objeto, o.lugar_encontrado,
                       o.fecha_encontrado, o.estado AS estado_objeto,
                       s.nombre_completo, s.descripcion, s.lugar_perdida,
                       s.fecha_perdida, s.estado, s.fecha_solicitud
                FROM solicitudes s JOIN objetos o USING (id_objeto)";
        $parametros = [];
        if ($id !== null) {
            $sql .= " WHERE s.id_solicitud = ?";
            $parametros[] = $id;
        } elseif ($estado !== null) {
            $sql .= " WHERE s.estado = ?";
            $parametros[] = $estado;
        }
        $stmt = $this->ejecutar($sql . " ORDER BY s.id_solicitud DESC", $parametros);
        if ($id === null) {
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
        $solicitud = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$solicitud) {
            throw new OutOfBoundsException("Solicitud no encontrada");
        }
        return $solicitud;
    }

    public function historial(): array {
        return $this->ejecutar(
            "SELECT e.id_entrega, e.id_solicitud, e.id_objeto, o.nombre AS objeto,
                    e.receptor, e.id_administrador, e.fecha_entrega
             FROM entregas e JOIN objetos o USING (id_objeto)
             ORDER BY e.fecha_entrega DESC, e.id_entrega DESC"
        )->fetchAll(PDO::FETCH_ASSOC);
    }

    public function actualizar(int $id, string $estado, ?string $cedula): array {
        $this->conexion->beginTransaction();
        try {
            // Serializar las decisiones sobre un mismo objeto.
            $objeto = $this->ejecutar(
                "SELECT id_objeto, estado FROM objetos WHERE id_objeto =
                    (SELECT id_objeto FROM solicitudes WHERE id_solicitud = ?) FOR UPDATE",
                [$id]
            )->fetch(PDO::FETCH_ASSOC);
            if (!$objeto) {
                throw new OutOfBoundsException("Solicitud no encontrada");
            }

            $solicitud = $this->ejecutar(
                "SELECT estado, cedula, nombre_completo FROM solicitudes
                 WHERE id_solicitud = ? FOR UPDATE",
                [$id]
            )->fetch(PDO::FETCH_ASSOC);
            if (!$solicitud) {
                throw new OutOfBoundsException("Solicitud no encontrada");
            }

            $estadoRequerido = $estado === "entregada" ? "aprobada" : "pendiente";
            if ($solicitud["estado"] !== $estadoRequerido) {
                throw new DomainException("La solicitud debe estar en estado $estadoRequerido");
            }
            if ($estado !== "rechazada" && $objeto["estado"] !== "disponible") {
                throw new DomainException("El objeto ya fue entregado");
            }

            $idObjeto = (int) $objeto["id_objeto"];
            if ($estado === "aprobada" && $this->ejecutar(
                "SELECT id_solicitud FROM solicitudes
                 WHERE id_objeto = ? AND estado = 'aprobada' LIMIT 1 FOR UPDATE",
                [$idObjeto]
            )->fetchColumn()) {
                throw new DomainException("El objeto ya tiene una solicitud aprobada");
            }

            $resultado = ["id_solicitud" => $id, "estado" => $estado];
            if ($estado === "entregada") {
                if (!hash_equals($solicitud["cedula"], $cedula)) {
                    throw new InvalidArgumentException("La cedula no coincide con la solicitud");
                }
                $this->ejecutar(
                    "INSERT INTO entregas (id_solicitud, id_objeto, receptor, id_administrador)
                     VALUES (?, ?, ?, 3)",
                    [$id, $idObjeto, $solicitud["nombre_completo"]]
                );
                $resultado["id_entrega"] = (int) $this->conexion->lastInsertId();
                $this->ejecutar("UPDATE objetos SET estado = 'entregado' WHERE id_objeto = ?", [$idObjeto]);
            }
            $this->ejecutar("UPDATE solicitudes SET estado = ? WHERE id_solicitud = ?", [$estado, $id]);
            $this->conexion->commit();
            return $resultado;
        } catch (Throwable $error) {
            if ($this->conexion->inTransaction()) {
                $this->conexion->rollBack();
            }
            throw $error;
        }
    }

    private function ejecutar(string $sql, array $parametros = []): PDOStatement {
        $stmt = $this->conexion->prepare($sql);
        $stmt->execute($parametros);
        return $stmt;
    }
}
