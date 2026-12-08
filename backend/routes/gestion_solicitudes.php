<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/../controllers/GestionSolicitudController.php";

try {
    $archivoConfig = __DIR__ . "/../config/database.local.php";
    $config = is_file($archivoConfig) ? require $archivoConfig : [];
    $token = getenv("ESPOL_ADMIN_TEST_TOKEN");
    // El esquema de pruebas no tiene roles ni sesiones. El token identifica al administrador 3.
    if (($config["database"] ?? null) !== "espol_lost_found_test" ||
        !$token || !hash_equals("Bearer " . $token, $_SERVER["HTTP_AUTHORIZATION"] ?? "")) {
        http_response_code(403);
        echo json_encode(["error" => "Acceso administrativo de pruebas requerido"]);
        exit;
    }

    $metodo = $_SERVER["REQUEST_METHOD"];
    if (!in_array($metodo, ["GET", "PATCH"], true)) {
        header("Allow: GET, PATCH");
        http_response_code(405);
        echo json_encode(["error" => "Metodo no permitido"]);
        exit;
    }

    $controlador = new GestionSolicitudController();
    $resultado = $metodo === "GET"
        ? $controlador->consultar($_GET)
        : $controlador->actualizar(file_get_contents("php://input"));
    echo json_encode($resultado, JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $error) {
    http_response_code(400);
    echo json_encode(["error" => $error->getMessage()]);
} catch (OutOfBoundsException $error) {
    http_response_code(404);
    echo json_encode(["error" => $error->getMessage()]);
} catch (DomainException $error) {
    http_response_code(409);
    echo json_encode(["error" => $error->getMessage()]);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(["error" => "Error interno del servidor"]);
}
