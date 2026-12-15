// Responsable: Geovanny Diaz
import {
  createContext,
  useContext,
  useState,
  useRef,
} from 'react';

import { OBJETOS_PRUEBA } from '../services/objetosService';

// Contexto para compartir los objetos encontrados.
const ObjetosContext = createContext(null);

export function ObjetosProvider({ children }) {

  // Almacena temporalmente los objetos publicados.
  const [objetos, setObjetos] = useState(OBJETOS_PRUEBA);

  // Genera identificadores después de los datos de prueba.
  const siguienteId = useRef(OBJETOS_PRUEBA.length + 1);

  // ESCRITURA: publica un objeto encontrado.
  const publicarObjeto = (datos) => {

    const nuevoObjeto = {
      ...datos,
      id_objeto: siguienteId.current++,
      estado: 'disponible',
    };

    setObjetos(prev => [nuevoObjeto, ...prev]);

    return nuevoObjeto;
  };

  return (
    <ObjetosContext.Provider value={{ objetos, publicarObjeto }}>
      {children}
    </ObjetosContext.Provider>
  );
}

// Hook personalizado para utilizar los objetos.
export function useObjetos() {

  const contexto = useContext(ObjetosContext);

  if (!contexto) {
    throw new Error('useObjetos debe utilizarse dentro de ObjetosProvider');
  }

  return contexto;
}
