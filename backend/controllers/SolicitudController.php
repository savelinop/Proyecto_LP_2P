<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Steven Avelino
 * Componente: Controlador de solicitudes
 * Avance 1: Backend
 *
 * Valida los datos recibidos y se comunica
 * con el modelo de solicitudes.
 */

require_once __DIR__ . "/../models/Solicitud.php";

class SolicitudController {

    private $modelo;

    // Inicializar el modelo de solicitudes
    public function __construct() {
        $this->modelo = new Solicitud();
    }

    // ESCRITURA: Crear una solicitud de recuperacion
    public function crear($datos, $foto) {

        // Campos obligatorios de la solicitud
        $campos = [
            "id_usuario",
            "id_objeto",
            "nombre_completo",
            "cedula",
            "correo_institucional",
            "descripcion",
            "lugar_perdida",
            "fecha_perdida"
        ];

        // Verificar que los campos no esten vacios
        foreach ($campos as $campo) {
            if (!isset($datos[$campo]) ||
                !is_scalar($datos[$campo]) ||
                trim((string) $datos[$campo]) === "") {

                throw new InvalidArgumentException(
                    "El campo $campo es obligatorio"
                );
            }
        }

        // Validar los identificadores
        foreach (["id_usuario", "id_objeto"] as $campo) {
            if (!filter_var($datos[$campo], FILTER_VALIDATE_INT,
                ["options" => ["min_range" => 1]])) {
                throw new InvalidArgumentException(
                    "Identificador incorrecto: $campo"
                );
            }
        }

        // Validar que la cedula tenga 10 digitos
        if (!preg_match("/^[0-9]{10}$/", $datos["cedula"])) {
            throw new InvalidArgumentException(
                "La cedula debe contener 10 digitos"
            );
        }

        // Validar el correo institucional
        if (!filter_var($datos["correo_institucional"],
            FILTER_VALIDATE_EMAIL) ||
            !str_ends_with(
                strtolower($datos["correo_institucional"]),
                "@espol.edu.ec"
            )) {

            throw new InvalidArgumentException(
                "Correo institucional incorrecto"
            );
        }

        // Validar la fecha de perdida
        $fecha = DateTime::createFromFormat(
            "!Y-m-d", $datos["fecha_perdida"]
        );

        if (!$fecha ||
            $fecha->format("Y-m-d") !== $datos["fecha_perdida"] ||
            $fecha > new DateTime("today")) {

            throw new InvalidArgumentException(
                "Fecha de perdida incorrecta"
            );
        }

        // Guardar la fotografia de la cedula
        $ruta = $this->guardarFoto($foto);
        $datos["foto_cedula"] = basename($ruta);

        // Registrar la solicitud mediante el modelo
        try {
            $id = $this->modelo->crear($datos);
        } catch (Throwable $error) {
            unlink($ruta);
            throw $error;
        }

        return [
            "mensaje" => "Solicitud registrada correctamente",
            "id_solicitud" => $id,
            "estado" => "pendiente"
        ];
    }

    // LECTURA: Consultar las solicitudes de un estudiante
    public function consultar($id_usuario) {

        // Validar el identificador del estudiante
        if (!filter_var($id_usuario, FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]])) {

            throw new InvalidArgumentException(
                "ID de usuario incorrecto"
            );
        }

        // Obtener las solicitudes mediante el modelo
        return $this->modelo->consultar($id_usuario);
    }

    // Guardar la fotografia en el servidor
    private function guardarFoto($foto) {

        if (!$foto || $foto["error"] !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException(
                "Debe adjuntar una fotografia de la cedula"
            );
        }

        // Limitar el archivo a 5 MB
        if ($foto["size"] > 5 * 1024 * 1024) {
            throw new InvalidArgumentException(
                "La imagen supera los 5 MB"
            );
        }

        // Comprobar el tipo real de la imagen
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tipo = $finfo->file($foto["tmp_name"]);

        $formatos = [
            "image/jpeg" => "jpg",
            "image/png" => "png"
        ];

        if (!isset($formatos[$tipo])) {
            throw new InvalidArgumentException(
                "Solo se permiten imagenes JPG y PNG"
            );
        }

        // Crear una carpeta privada para las fotografias
        $carpeta = __DIR__ . "/../uploads/cedulas/";

        if (!is_dir($carpeta)) {
            mkdir($carpeta, 0700, true);
        }

        // Generar un nombre unico para evitar duplicados
        $nombre = bin2hex(random_bytes(16))
                  . "." . $formatos[$tipo];

        $ruta = $carpeta . $nombre;

        // Almacenar la imagen
        if (!move_uploaded_file($foto["tmp_name"], $ruta)) {
            throw new RuntimeException(
                "No se pudo guardar la fotografia"
            );
        }

        return $ruta;
    }
}