<?php

function conectarBD() {
    $config = require __DIR__ . "/database.local.php";

    $host = $config["host"];
    $port = $config["port"];
    $database = $config["database"];
    $username = $config["username"];
    $password = $config["password"];

    $dsn = "mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4";

    $conexion = new PDO($dsn, $username, $password);

    $conexion->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    return $conexion;
}