
// Usuarios ficticios para probar el frontend.
// No representan cuentas reales ni registros de MySQL.
export const USUARIOS_PRUEBA = [
  {
    id_usuario: 1,
    nombre: 'Estudiante de prueba',
    correo: 'estudiante@espol.edu.ec',
    password: 'Prueba123',
    rol: 'estudiante',
  },
  {
    id_usuario: 3,
    nombre: 'Administrador de prueba',
    correo: 'admin@espol.edu.ec',
    password: 'Admin123',
    rol: 'administrador',
  },
];

// Busca un usuario que coincida con las credenciales ingresadas.
export function validarCredenciales(usuarios, correo, password) {

  const correoNormalizado = correo.trim().toLowerCase();

  return usuarios.find(
    usuario =>
      usuario.correo === correoNormalizado &&
      usuario.password === password
  );
}

// Devuelve los datos necesarios para la sesión.
// Excluye la contraseña de la información compartida.
export function obtenerDatosSesion(usuario) {
  return {
    id_usuario: usuario.id_usuario,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
  };
}
