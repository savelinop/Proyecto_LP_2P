
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Pantallas de autenticación desarrolladas por Steven.
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import SesionPruebaScreen from '../screens/auth/SesionPruebaScreen';

// Pantallas de recuperación y consulta de solicitudes.
import SolicitudScreen from '../screens/solicitudes/SolicitudScreen';
import MisSolicitudesScreen from '../screens/solicitudes/MisSolicitudesScreen';
import GestionSolicitudesScreen from '../screens/solicitudes/GestionSolicitudesScreen';

// Pantallas de objetos encontrados desarrolladas por Geovanny.
import InicioScreen from '../screens/objetos/InicioScreen';
import BuscarObjetosScreen from '../screens/objetos/BuscarObjetosScreen';
import DetalleObjetoScreen from '../screens/objetos/DetalleObjetoScreen';
import PublicarObjetoScreen from '../screens/objetos/PublicarObjetoScreen';

// Permite conocer si existe un usuario autenticado.
import { useAuth } from '../context/AuthContext';

// Crea la pila de navegación de la aplicación.
const Stack = createNativeStackNavigator();

// Navegador principal de ESPOL Lost & Found.
export default function AppNavigator() {

  // Recupera el usuario de la sesión actual.
  const { usuario } = useAuth();

  return (
    <NavigationContainer>

      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#003B71',
          },
          headerTintColor: '#FFFFFF',
          headerTitleAlign: 'center',
        }}
      >

        {/* Comprueba si el usuario ha iniciado sesión. */}
        {!usuario ? (

          // Pantallas disponibles sin autenticación.
          <>
            {/* Pantalla de inicio de sesión. */}
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{
                headerShown: false,
              }}
            />

            {/* Pantalla de registro de estudiantes. */}
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{
                title: 'Crear cuenta',
              }}
            />
          </>

        ) : (

          // Pantallas disponibles con una sesión activa.
          <>
            {/* Pantalla inicial según el rol. */}
            {usuario.rol === 'estudiante' ? (
              <Stack.Screen
                name="Inicio"
                component={InicioScreen}
                options={{
                  title: 'ESPOL Lost & Found',
                }}
              />
            ) : (
              <>
                {/* Temporal hasta integrar el panel de Mateo. */}
                <Stack.Screen
                  name="SesionPrueba"
                  component={SesionPruebaScreen}
                  options={{
                    title: 'Administración',
                    headerBackVisible: false,
                    gestureEnabled: false,
                  }}
                />

                <Stack.Screen name="GestionSolicitudes" component={GestionSolicitudesScreen} options={{ title: 'Solicitudes' }} />
                <Stack.Screen name="HistorialEntregas" component={GestionSolicitudesScreen} options={{ title: 'Entregas' }} />

                {/* ESCRITURA: publicar un objeto encontrado. */}
                <Stack.Screen
                  name="PublicarObjeto"
                  component={PublicarObjetoScreen}
                  options={{
                    title: 'Publicar objeto',
                  }}
                />
              </>
            )}

            {/* LECTURA: búsqueda y detalle de objetos. */}
            <Stack.Screen
              name="BuscarObjetos"
              component={BuscarObjetosScreen}
              options={{
                title: 'Buscar objetos',
              }}
            />
            <Stack.Screen
              name="DetalleObjeto"
              component={DetalleObjetoScreen}
              options={{
                title: 'Detalle del objeto',
              }}
            />

            {/* Funcionalidades exclusivas de los estudiantes. */}
            {usuario.rol === 'estudiante' && (
              <>

                {/* ESCRITURA: crear una solicitud de recuperación. */}
                <Stack.Screen
                  name="Solicitud"
                  component={SolicitudScreen}
                  options={{
                    title: 'Solicitar recuperación',
                  }}
                />

                {/* LECTURA: consultar las solicitudes registradas. */}
                <Stack.Screen
                  name="MisSolicitudes"
                  component={MisSolicitudesScreen}
                  options={{
                    title: 'Seguimiento',
                  }}
                />

              </>
            )}

          </>

        )}

      </Stack.Navigator>

    </NavigationContainer>
  );
}
