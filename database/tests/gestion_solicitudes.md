# Gestión administrativa de solicitudes y entregas

Responsable: Mateo Gallegos.

## Preparar el entorno de pruebas

1. En una instancia MySQL de pruebas, ejecuta `database/tests/objetos_test.sql` y `database/tests/solicitudes_test.sql`. Estos scripts preparan los usuarios ficticios, incluido el administrador 3.
2. Selecciona `espol_lost_found_test` y aplica `database/solicitudes.sql` y `database/entregas.sql` en ese orden. Ambos archivos crean tablas en la base seleccionada.
3. Copia `backend/config/database.example.php` a `backend/config/database.local.php`. Configura la conexión de pruebas y habilita `pdo_mysql` en PHP.
4. Inicia PHP desde la raíz del repositorio y usa el mismo token en la terminal de pruebas. Sirve únicamente la carpeta de rutas para evitar publicar las fotos de cédulas.

```powershell
$env:ESPOL_ADMIN_TEST_TOKEN = [guid]::NewGuid().ToString('N')
php -S 127.0.0.1:8000 -t backend/routes
```

El token representa al administrador ficticio con ID 3 mientras se incorpora la autenticación. La ruta requiere el nombre de base de pruebas y el encabezado `Authorization: Bearer <token>`.

## API

Ruta base: `http://127.0.0.1:8000/gestion_solicitudes.php`.

| Método | Datos | Resultado |
|---|---|---|
| GET | `?estado=pendiente` (filtro opcional) | Lista de solicitudes para revisión |
| GET | `?id_solicitud=1` | Detalle de la solicitud y del objeto |
| PATCH | `{"id_solicitud":1,"estado":"aprobada"}` | Aprueba una solicitud pendiente para un objeto disponible |
| PATCH | `{"id_solicitud":2,"estado":"rechazada"}` | Rechaza una solicitud pendiente |
| PATCH | `{"id_solicitud":1,"estado":"entregada","cedula":"0123456789"}` | Valida la cédula y registra la entrega de una solicitud aprobada |
| GET | `?recurso=entregas` | Devuelve el objeto, receptor, administrador y fecha de cada entrega registrada |

Una entrega guarda el registro y cambia los estados del objeto y la solicitud en una sola transacción. Solo se permite una solicitud aprobada a la vez y una entrega por objeto. Las demás solicitudes conservan su estado para revisión. El historial se construye con la tabla `entregas` y empieza con los registros hechos desde este flujo.

## Ejecutar la prueba de integración

En otra terminal, asigna a `ESPOL_ADMIN_TEST_TOKEN` el mismo valor usado por el servidor.

```powershell
php database/tests/gestion_solicitudes_test.php
```

La prueba crea un objeto y dos solicitudes ficticias, muestra los resultados HTTP y elimina sus propios registros al terminar. Para el informe, captura la salida donde se leen las decisiones, el registro de la entrega y la consulta del historial.
