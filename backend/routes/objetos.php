<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Geovanny Diaz
 * Componente: Ruta de objetos encontrados
 * Avance 1: Backend
 *
 * POST: Registrar un objeto encontrado 
 * GET: Consultar objetos disponibles con filtros
 *     
 */

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/../controllers/ObjetoController.php";

try {

    // Identificar el metodo HTTP recibido
    $metodo = $_SERVER["REQUEST_METHOD"];

    // Mientras no exista autenticacion, el registro de objetos
    // (solo administrador) se habilita unicamente en la base de pruebas
    if ($metodo === "POST") {

        $config = require __DIR__ . "/../config/database.local.php";

        if ($config["database"] !== "espol_lost_found_test") {
            http_response_code(403);

            echo json_encode([
                "error" => "Registro habilitado solo para pruebas"
            ]);

            exit;
        }
    }

    // Inicializar el controlador
    $controlador = new ObjetoController();

    switch ($metodo) {

        // ESCRITURA: Registrar un objeto encontrado
        case "POST":

            $resultado = $controlador->crear(
                $_POST,
                $_FILES["foto"] ?? null
            );

            http_response_code(201);
            echo json_encode($resultado);

            break;

        // LECTURA: Consultar objetos disponibles
        case "GET":

            $resultado = $controlador->consultar($_GET);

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
