
import {
  createContext,
  useContext,
  useState,
  useRef,
} from 'react';

// Contexto para compartir las solicitudes de recuperación.
const SolicitudesContext = createContext(null);

export function SolicitudesProvider({ children }) {

  // Almacena temporalmente las solicitudes creadas.
  const [solicitudes, setSolicitudes] = useState([]);

  // Genera un identificador único para cada solicitud.
  const siguienteId = useRef(1);

  // ESCRITURA: registra una nueva solicitud simulada.
  const crearSolicitud = (datos) => {

    const nuevaSolicitud = {
      ...datos,
      id_solicitud: siguienteId.current++,
      estado: 'pendiente',
      fecha_solicitud: new Date().toISOString(),
    };

    // Agrega la solicitud sin eliminar las anteriores.
    setSolicitudes(prev => [
      nuevaSolicitud,
      ...prev,
    ]);

    return nuevaSolicitud;
  };

  // LECTURA: obtiene las solicitudes de un estudiante.
  const consultarMisSolicitudes = (idUsuario) => {
    return solicitudes.filter(
      solicitud => solicitud.id_usuario === idUsuario
    );
  };

  // Proporciona las operaciones a las demás pantallas.
  return (
    <SolicitudesContext.Provider
      value={{
        solicitudes,
        crearSolicitud,
        consultarMisSolicitudes,
      }}
    >
      {children}
    </SolicitudesContext.Provider>
  );
}

// Hook personalizado para utilizar las solicitudes.
export function useSolicitudes() {

  const contexto = useContext(SolicitudesContext);

  if (!contexto) {
    throw new Error(
      'useSolicitudes debe utilizarse dentro de SolicitudesProvider'
    );
  }

  return contexto;
}
