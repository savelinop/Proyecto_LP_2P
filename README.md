
# ESPOL Lost & Found

Aplicación móvil para publicar, buscar y recuperar objetos perdidos dentro del campus de ESPOL.

Proyecto académico de la materia Lenguajes de Programación.

## Integrantes

- Steven Avelino
- Geovanny Diaz
- Mateo Gallegos

## Tecnologías utilizadas

### Backend

- PHP
- MySQL
- API REST
- JSON
- Arquitectura MVC
- XAMPP
- Postman

### Frontend

- JavaScript
- React Native
- Expo
- React Navigation
- Context API
- Expo Image Picker
- DateTimePicker
- Expo Vector Icons

### Herramientas de desarrollo

- Visual Studio Code
- Git y GitHub
- Proto.io
- Expo Go

## 1. Estado del Backend

| Funcionalidad | Responsable | Estado |
|---|---|---|
| Publicación de objetos encontrados | Geovanny Diaz | Implementado |
| Búsqueda y filtrado de objetos | Geovanny Diaz | Implementado |
| Creación de solicitudes de recuperación | Steven Avelino | Implementado |
| Consulta de solicitudes | Steven Avelino | Implementado |
| Validación de datos y fotografías | Steven Avelino | Implementado |
| Verificación, aprobación y rechazo de solicitudes | Mateo Gallegos | Implementado |
| Registro de entregas | Mateo Gallegos | Implementado |
| Consulta del historial de entregas | Mateo Gallegos | Implementado |

Las funcionalidades del backend fueron desarrolladas mediante PHP y MySQL, utilizando peticiones HTTP y respuestas en formato JSON.

### Endpoints disponibles

| Método | Ruta | Funcionalidad |
|---|---|---|
| POST | objetos.php | Publicar objetos |
| GET | objetos.php | Buscar y filtrar objetos |
| POST | solicitudes.php | Crear solicitud |
| GET | solicitudes.php | Consultar mis solicitudes |
| GET | gestion_solicitudes.php | Consultar solicitudes |
| PATCH | gestion_solicitudes.php | Aprobar, rechazar y registrar entregas |
| GET | gestion_solicitudes.php?recurso=entregas | Consultar historial |

Las rutas se encuentran dentro de backend/routes/.

## 2. Estado del Frontend

### Steven Avelino

- [x] Configuración inicial de React Native y Expo.
- [x] Arquitectura del frontend.
- [x] Navegación general.
- [x] Inicio de sesión.
- [x] Registro de usuarios.
- [x] Autenticación simulada.
- [x] Gestión de sesiones y roles.
- [x] Cierre de sesión.
- [x] Formulario de solicitud de recuperación.
- [x] Validación de datos personales.
- [x] Selección y visualización de fotografías.
- [x] Selector de fechas.
- [x] Consulta de mis solicitudes.
- [x] Filtrado de solicitudes por estado.
- [x] Contextos compartidos.
- [x] Verificación de dependencias con Expo Doctor.

### Geovanny Diaz

- [x] Pantalla principal del estudiante.
- [x] Publicación de objetos encontrados.
- [x] Búsqueda y filtrado de objetos.
- [x] Pantalla de detalles del objeto.
- [x] Componentes visuales reutilizables.
- [x] Sistema de diseño compartido.

### Mateo Gallegos

- [ ] Panel principal del administrador.
- [ ] Listado de solicitudes de recuperación.
- [ ] Verificación de solicitudes.
- [ ] Aprobación y rechazo de solicitudes.
- [ ] Registro de entregas.
- [ ] Historial de objetos recuperados.
- [ ] Actualización de estados en el contexto compartido.


## 3. Credenciales de prueba

Actualmente la autenticación funciona mediante datos simulados.

### Estudiante

| Campo | Valor |
|---|---|
| Correo | estudiante@espol.edu.ec |
| Contraseña | Prueba123 |
| Rol | estudiante |

### Administrador

| Campo | Valor |
|---|---|
| Correo | admin@espol.edu.ec |
| Contraseña | Admin123 |
| Rol | administrador |


AUN NO ESTA CONECTADO el frontend con el backend.

