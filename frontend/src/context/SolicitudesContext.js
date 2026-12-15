import { createContext, useContext, useRef, useState } from 'react';
import { cambiarEstado } from '../services/gestionSolicitudes.mjs';

const SolicitudesContext = createContext(null);

export function SolicitudesProvider({ children }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const actual = useRef([]);
  const siguienteId = useRef(1);

  function guardar(lista) {
    actual.current = lista;
    setSolicitudes(lista);
  }

  function crearSolicitud(datos) {
    const nueva = { ...datos, id_solicitud: siguienteId.current++, estado: 'pendiente', fecha_solicitud: new Date().toISOString() };
    guardar([nueva, ...actual.current]);
    return nueva;
  }

  function consultarMisSolicitudes(idUsuario) {
    return solicitudes.filter(s => !s.demo && s.id_usuario === idUsuario);
  }

  function gestionarSolicitud(id, accion, cedula) {
    const actualizada = cambiarEstado(actual.current.find(s => s.id_solicitud === id), accion, cedula);
    guardar(actual.current.map(s => s.id_solicitud === id ? actualizada : s));
    return actualizada;
  }

  function cargarSolicitudesDemo() {
    if (actual.current.length) return;
    crearSolicitud({ demo: true, objeto: 'Calculadora Casio', nombre_completo: 'Estudiante de prueba A', cedula: '0000000001', descripcion: 'Calculadora negra con tapa', lugar_perdida: 'Laboratorio', fecha_perdida: '2026-12-12' });
    crearSolicitud({ demo: true, objeto: 'Llaves', nombre_completo: 'Estudiante de prueba B', cedula: '0000000002', descripcion: 'Llavero azul con dos llaves', lugar_perdida: 'Biblioteca', fecha_perdida: '2026-12-12' });
  }

  return (
    <SolicitudesContext.Provider value={{ solicitudes, crearSolicitud, consultarMisSolicitudes, gestionarSolicitud, cargarSolicitudesDemo }}>
      {children}
    </SolicitudesContext.Provider>
  );
}

export function useSolicitudes() {
  const contexto = useContext(SolicitudesContext);
  if (!contexto) throw new Error('useSolicitudes debe utilizarse dentro de SolicitudesProvider');
  return contexto;
}
