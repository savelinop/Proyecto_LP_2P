<?php

// Ejecutar contra un servidor PHP local y una base de datos de pruebas.
require_once __DIR__ . "/../../backend/config/database.php";

$config = require __DIR__ . "/../../backend/config/database.local.php";
$token = getenv("ESPOL_ADMIN_TEST_TOKEN");
if ($config["database"] !== "espol_lost_found_test" || !$token) {
    throw new RuntimeException("Configure la base de pruebas y ESPOL_ADMIN_TEST_TOKEN");
}
$puerto = filter_var($argv[1] ?? 8000, FILTER_VALIDATE_INT, [
    "options" => ["min_range" => 1, "max_range" => 65535]
]);
if (!$puerto) {
    throw new InvalidArgumentException("Puerto incorrecto");
}
$url = "http://127.0.0.1:$puerto/gestion_solicitudes.php";
$conexion = conectarBD();

function verificar(bool $condicion, string $mensaje): void {
    if (!$condicion) {
        throw new RuntimeException($mensaje);
    }
}

function peticion(string $nombre, int $esperado, string $consulta = "",
                  ?array $datos = null, bool $autorizada = true): array {
    global $url, $token;
    $encabezados = "Content-Type: application/json\r\n";
    if ($autorizada) {
        $encabezados .= "Authorization: Bearer $token\r\n";
    }
    $opciones = [
        "method" => $datos === null ? "GET" : "PATCH",
        "header" => $encabezados,
        "ignore_errors" => true,
        "timeout" => 5
    ];
    if ($datos !== null) {
        $opciones["content"] = json_encode($datos, JSON_THROW_ON_ERROR);
    }
    $respuesta = file_get_contents($url . $consulta, false, stream_context_create(["http" => $opciones]));
    $estado = explode(" ", $http_response_header[0] ?? "", 3)[1] ?? "sin respuesta";
    verificar((string) $esperado === $estado, "$nombre: se esperaba HTTP $esperado, llego $estado");
    $json = json_decode($respuesta, true, 512, JSON_THROW_ON_ERROR);
    echo "$nombre | HTTP $estado | $respuesta\n";
    return $json;
}

$idObjeto = null;
try {
    $conexion->exec(
        "INSERT INTO objetos (id_administrador, nombre, descripcion, categoria, lugar_encontrado,
                              fecha_encontrado, foto)
         VALUES (3, 'Mochila de prueba Mateo', 'Mochila azul', 'accesorios', 'Biblioteca',
                 CURRENT_DATE, 'prueba.jpg')"
    );
    $idObjeto = (int) $conexion->lastInsertId();
    $agregar = $conexion->prepare(
        "INSERT INTO solicitudes (id_usuario, id_objeto, nombre_completo, cedula, foto_cedula,
                                  correo_institucional, descripcion, lugar_perdida, fecha_perdida)
         VALUES (?, ?, ?, '0123456789', 'prueba.jpg', 'prueba@espol.edu.ec',
                 'Mochila azul', 'Biblioteca', CURRENT_DATE)"
    );
    $agregar->execute([1, $idObjeto, "Estudiante ficticio A"]);
    $id = (int) $conexion->lastInsertId();
    $agregar->execute([2, $idObjeto, "Estudiante ficticio B"]);
    $otra = (int) $conexion->lastInsertId();

    peticion("Acceso sin credencial", 403, autorizada: false);
    $detalle = peticion("Detalle de solicitud", 200, "?id_solicitud=$id");
    verificar($detalle["estado"] === "pendiente" && !isset($detalle["cedula"]) && !isset($detalle["foto_cedula"]),
        "El detalle debe mostrar el estado sin exponer la cedula");
    peticion("Filtro invalido", 400, "?estado=incorrecto");
    peticion("Solicitud inexistente", 404, "?id_solicitud=4294967295");

    $accion = ["id_solicitud" => $id, "estado" => "entregada", "cedula" => "0123456789"];
    peticion("Entrega sin aprobacion", 409, datos: $accion);
    peticion("Aprobar solicitud", 200, datos: ["id_solicitud" => $id, "estado" => "aprobada"]);
    peticion("Evitar segunda aprobacion del objeto", 409,
        datos: ["id_solicitud" => $otra, "estado" => "aprobada"]);
    peticion("Rechazar otra solicitud", 200, datos: ["id_solicitud" => $otra, "estado" => "rechazada"]);
    peticion("Cedula incorrecta", 400, datos: array_replace($accion, ["cedula" => "0000000000"]));
    $detalle = peticion("Estado despues de intento fallido", 200, "?id_solicitud=$id");
    verificar($detalle["estado"] === "aprobada" && $detalle["estado_objeto"] === "disponible",
        "El intento fallido no debe cambiar los estados");

    $entrega = peticion("Registrar entrega", 200, datos: $accion);
    peticion("Evitar entrega duplicada", 409, datos: $accion);
    $detalle = peticion("Estados finales", 200, "?id_solicitud=$id");
    verificar($detalle["estado"] === "entregada" && $detalle["estado_objeto"] === "entregado",
        "La entrega debe actualizar ambos estados");
    $historial = peticion("Historial de entregas", 200, "?recurso=entregas");
    $filas = array_values(array_filter($historial, fn($fila) => (int) $fila["id_solicitud"] === $id));
    verificar(count($filas) === 1 && $filas[0]["receptor"] === "Estudiante ficticio A"
        && (int) $filas[0]["id_entrega"] === $entrega["id_entrega"] && !empty($filas[0]["fecha_entrega"]),
        "El historial debe mostrar una sola entrega con receptor y fecha");
    echo "Prueba de integracion completada.\n";
} finally {
    if ($idObjeto !== null) {
        $conexion->prepare("DELETE FROM entregas WHERE id_objeto = ?")->execute([$idObjeto]);
        $conexion->prepare("DELETE FROM solicitudes WHERE id_objeto = ?")->execute([$idObjeto]);
        $conexion->prepare("DELETE FROM objetos WHERE id_objeto = ?")->execute([$idObjeto]);
    }
}
