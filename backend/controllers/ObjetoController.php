<?php

/*
 * Proyecto: ESPOL Lost & Found
 * Responsable: Geovanny Diaz
 * Componente: Controlador de objetos encontrados
 * Avance 1: Backend
 *
 * Valida los datos recibidos y se comunica
 * con el modelo de objetos encontrados.
 */

require_once __DIR__ . "/../models/ObjetoEncontrado.php";

class ObjetoController {

    private $modelo;

    // Categorias permitidas (ajustar segun la propuesta del grupo)
    private const CATEGORIAS = [
        "electronicos",
        "documentos",
        "ropa",
        "accesorios",
        "utiles",
        "llaves",
        "otros"
    ];

    // Inicializar el modelo de objetos
    public function __construct() {
        $this->modelo = new ObjetoEncontrado();
    }

    // ESCRITURA: Registrar un objeto encontrado
    public function crear($datos, $foto) {

        // Campos obligatorios del objeto
        $campos = [
            "id_administrador",
            "nombre",
            "descripcion",
            "categoria",
            "lugar_encontrado",
            "fecha_encontrado"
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

            // Quitar espacios sobrantes
            $datos[$campo] = trim((string) $datos[$campo]);
        }

        // Validar el identificador del administrador
        if (!filter_var($datos["id_administrador"], FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]])) {

            throw new InvalidArgumentException(
                "Identificador incorrecto: id_administrador"
            );
        }

        // Validar la longitud de los textos
        foreach (["nombre", "lugar_encontrado"] as $campo) {
            if (mb_strlen($datos[$campo]) > 150) {
                throw new InvalidArgumentException(
                    "El campo $campo supera los 150 caracteres"
                );
            }
        }

        // Validar la categoria
        if (!in_array($datos["categoria"], self::CATEGORIAS, true)) {
            throw new InvalidArgumentException(
                "Categoria incorrecta. Permitidas: "
                . implode(", ", self::CATEGORIAS)
            );
        }

        // Validar la fecha en que se encontro el objeto
        $this->validarFecha(
            $datos["fecha_encontrado"],
            "Fecha de hallazgo incorrecta",
            true
        );

        // Guardar la fotografia del objeto
        $ruta = $this->guardarFoto($foto);
        $datos["foto"] = basename($ruta);

        // Registrar el objeto mediante el modelo
        try {
            $id = $this->modelo->crear($datos);
        } catch (Throwable $error) {
            unlink($ruta);
            throw $error;
        }

        return [
            "mensaje" => "Objeto registrado correctamente",
            "id_objeto" => $id,
            "estado" => "disponible"
        ];
    }

    // LECTURA: Consultar objetos disponibles
    public function consultar($parametros) {

        $filtros = [];

        // Tomar solo los filtros permitidos que no esten vacios
        foreach (["categoria", "lugar", "fecha"] as $filtro) {

            if (!isset($parametros[$filtro])) {
                continue;
            }

            if (!is_scalar($parametros[$filtro])) {
                throw new InvalidArgumentException(
                    "Filtro incorrecto: $filtro"
                );
            }

            $valor = trim((string) $parametros[$filtro]);

            if ($valor !== "") {
                $filtros[$filtro] = $valor;
            }
        }

        // Validar la categoria del filtro
        if (isset($filtros["categoria"]) &&
            !in_array($filtros["categoria"], self::CATEGORIAS, true)) {

            throw new InvalidArgumentException(
                "Categoria incorrecta. Permitidas: "
                . implode(", ", self::CATEGORIAS)
            );
        }

        // Validar el lugar del filtro
        if (isset($filtros["lugar"]) &&
            mb_strlen($filtros["lugar"]) > 150) {

            throw new InvalidArgumentException(
                "El filtro lugar supera los 150 caracteres"
            );
        }

        // Validar la fecha del filtro (puede ser cualquier fecha valida)
        if (isset($filtros["fecha"])) {
            $this->validarFecha(
                $filtros["fecha"],
                "Fecha incorrecta, use el formato AAAA-MM-DD",
                false
            );
        }

        // Obtener los objetos mediante el modelo
        return $this->modelo->consultar($filtros);
    }

    // Validar una fecha con formato AAAA-MM-DD
    private function validarFecha($texto, $mensaje, $noFutura) {

        $fecha = DateTime::createFromFormat("!Y-m-d", $texto);

        if (!$fecha ||
            $fecha->format("Y-m-d") !== $texto ||
            ($noFutura && $fecha > new DateTime("today"))) {

            throw new InvalidArgumentException($mensaje);
        }
    }

    // Guardar la fotografia en el servidor
    private function guardarFoto($foto) {

        if (!$foto || $foto["error"] !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException(
                "Debe adjuntar una fotografia del objeto"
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

        // Crear la carpeta de fotografias de objetos
        // (a diferencia de las cedulas, estas fotos se muestran a los estudiantes)
        $carpeta = __DIR__ . "/../uploads/objetos/";

        if (!is_dir($carpeta)) {
            mkdir($carpeta, 0755, true);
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
