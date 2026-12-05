<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Steven Avelino
 * Componente: Ruta de solicitudes
 * Avance 1: Backend
 *
 * POST: Registrar una solicitud de recuperacion.
 * GET: Consultar las solicitudes de un estudiante.
 */

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../controllers/SolicitudController.php";

try {

    // Verificar que se utilice la base de datos de pruebas
    // mientras no exista autenticacion de usuarios
    $config = require __DIR__ . "/../config/database.local.php";

    if ($config["database"] !== "espol_lost_found_test") {
        http_response_code(403);

        echo json_encode([
            "error" => "Ruta habilitada solo para pruebas"
        ]);

        exit;
    }

    // Inicializar el controlador
    $controlador = new SolicitudController();

    // Identificar el metodo HTTP recibido
    $metodo = $_SERVER["REQUEST_METHOD"];

    switch ($metodo) {

        // ESCRITURA: Registrar una solicitud
        case "POST":

            $resultado = $controlador->crear(
                $_POST,
                $_FILES["foto_cedula"] ?? null
            );

            http_response_code(201);
            echo json_encode($resultado);

            break;

        // LECTURA: Consultar solicitudes
        case "GET":

            $id_usuario = $_GET["id_usuario"] ?? null;

            $resultado = $controlador->consultar($id_usuario);

            http_response_code(200);
            echo json_encode($resultado);

            break;

        // Rechazar metodos no permitidos
        default:

            header("Allow: GET, POST");
            http_response_code(405);

            echo json_encode([
                "error" => "Metodo no permitido"
            ]);

            break;
    }

// Manejar errores de validacion
} catch (InvalidArgumentException $error) {

    http_response_code(400);

    echo json_encode([
        "error" => $error->getMessage()
    ]);

// Manejar errores de la base de datos
} catch (PDOException $error) {

    http_response_code(500);

    echo json_encode([
        "error" => "Error en la base de datos"
    ]);

// Manejar otros errores del servidor
} catch (Throwable $error) {

    http_response_code(500);

    echo json_encode([
        "error" => "Error interno del servidor"
    ]);
}