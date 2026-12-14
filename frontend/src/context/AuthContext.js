
import {
  createContext,
  useContext,
  useState,
  useRef,
} from 'react';

import {
  USUARIOS_PRUEBA,
  validarCredenciales,
  obtenerDatosSesion,
} from '../services/authService';

// Contexto que permite compartir la sesión
// entre las diferentes pantallas de la aplicación.
const AuthContext = createContext(null);

// Proveedor encargado de administrar la autenticación.
export function AuthProvider({ children }) {

  // Almacena el usuario que ha iniciado sesión.
  const [usuario, setUsuario] = useState(null);

  // Almacena temporalmente los usuarios registrados.
  const [usuarios, setUsuarios] = useState(
    USUARIOS_PRUEBA
  );

  // Genera identificadores para los nuevos usuarios ficticios.
  const siguienteId = useRef(100);

  // Inicia sesión utilizando las credenciales ingresadas.
  const iniciarSesion = (correo, password) => {

    const encontrado = validarCredenciales(
      usuarios,
      correo,
      password
    );

    // Comprueba que las credenciales sean correctas.
    if (!encontrado) {
      return {
        ok: false,
        mensaje: 'Correo o contraseña incorrectos.',
      };
    }

    // Guarda la información del usuario sin su contraseña.
    setUsuario(obtenerDatosSesion(encontrado));

    return {
      ok: true,
      mensaje: 'Inicio de sesión exitoso.',
    };
  };

  // Registra temporalmente un nuevo estudiante.
  const registrarUsuario = (datos) => {

    const correo = datos.correo.trim().toLowerCase();

    // Evita registrar dos usuarios con el mismo correo.
    const existe = usuarios.some(
      item => item.correo === correo
    );

    if (existe) {
      return {
        ok: false,
        mensaje: 'Este correo ya está registrado.',
      };
    }

    // Crea un nuevo usuario con el rol de estudiante.
    const nuevoUsuario = {
      id_usuario: siguienteId.current++,
      nombre: datos.nombre.trim(),
      correo: correo,
      password: datos.password,
      rol: 'estudiante',
    };

    // Agrega el usuario al listado temporal.
    setUsuarios(prev => [
      ...prev,
      nuevoUsuario,
    ]);

    return {
      ok: true,
      mensaje: 'Cuenta creada. Ya puedes iniciar sesión.',
    };
  };

  // Elimina la sesión del usuario actual.
  const cerrarSesion = () => {
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para acceder a la sesión
// desde cualquier pantalla de la aplicación.
export function useAuth() {

  const contexto = useContext(AuthContext);

  // Comprueba que la pantalla esté dentro del proveedor.
  if (!contexto) {
    throw new Error(
      'useAuth debe utilizarse dentro de AuthProvider'
    );
  }

  return contexto;
}
