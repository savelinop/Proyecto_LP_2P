
import { StatusBar } from 'expo-status-bar';

import AppNavigator from './src/navigation/AppNavigator';

// Contextos compartidos de la aplicación.
import { AuthProvider } from './src/context/AuthContext';
import {
  SolicitudesProvider
} from './src/context/SolicitudesContext';
import { ObjetosProvider } from './src/context/ObjetosContext';

// Componente principal de ESPOL Lost & Found.
export default function App() {
  return (

    // Comparte la sesión del usuario.
    <AuthProvider>

      {/* Comparte las solicitudes entre las pantallas. */}
      <SolicitudesProvider>

        {/* Comparte los objetos encontrados. */}
        <ObjetosProvider>

          <StatusBar style="auto" />

          {/* Administra la navegación general. */}
          <AppNavigator />

        </ObjetosProvider>

      </SolicitudesProvider>

    </AuthProvider>
  );
}
