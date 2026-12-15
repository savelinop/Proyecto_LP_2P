// Responsable: Geovanny Diaz
import {
  createContext,
  useContext,
  useState,
  useRef,
} from 'react';

import { OBJETOS_PRUEBA } from '../services/objetosService';

// Fotografías de los objetos de prueba, según su identificador.
const FOTOS_PRUEBA = {
  1: require('../../assets/calculadora.jpg'),
  2: require('../../assets/llaves.png'),
  3: require('../../assets/cargador.png'),
  4: require('../../assets/chaqueta.png'),
};

const OBJETOS_INICIALES = OBJETOS_PRUEBA.map(objeto => ({
  ...objeto,
  foto: FOTOS_PRUEBA[objeto.id_objeto],
}));

// Contexto para compartir los objetos encontrados.
const ObjetosContext = createContext(null);

export function ObjetosProvider({ children }) {

  // Almacena temporalmente los objetos publicados.
  const [objetos, setObjetos] = useState(OBJETOS_INICIALES);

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
