
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';

// Pantalla temporal para comprobar la autenticación y los roles.
export default function SesionPruebaScreen({ navigation }) {
  // Recupera los datos del usuario autenticado.
  const { usuario, cerrarSesion } = useAuth();

  // Evita acceder a datos cuando no existe una sesión.
  if (!usuario) {
    return null;
  }

  // Identifica si el usuario tiene el rol de administrador.
  const esAdministrador =
    usuario.rol === 'administrador';

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >

      <ScrollView contentContainerStyle={styles.content}>

        <View style={styles.card}>

          {/* Representa visualmente el rol del usuario. */}
          <View style={styles.iconContainer}>
            <Ionicons
              name={
                esAdministrador
                  ? 'shield-checkmark-outline'
                  : 'school-outline'
              }
              size={40}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.title}>
            ¡Bienvenido!
          </Text>

          <Text style={styles.name}>
            {usuario.nombre}
          </Text>

          <Text style={styles.email}>
            {usuario.correo}
          </Text>

          {/* Muestra el rol obtenido de la sesión. */}
          <View style={styles.roleContainer}>
            <Text style={styles.role}>
              {esAdministrador
                ? 'Administrador'
                : 'Estudiante'}
            </Text>
          </View>

          <Text style={styles.success}>
            Inicio de sesión exitoso
          </Text>

          {/* Informa que esta pantalla es provisional. */}
          <Text style={styles.description}>
            {esAdministrador
              ? 'Revisa solicitudes y consulta las entregas registradas.'
              : 'Pantalla del estudiante pendiente de integración.'}
          </Text>
          {/* Acceso del administrador a los objetos encontrados. */}
          {esAdministrador && (
            <>
              <Pressable style={[styles.button, { marginBottom: 16 }]} onPress={() => navigation.navigate('GestionSolicitudes')} accessibilityRole="button">
                <Ionicons name="clipboard-outline" size={22} color="#FFFFFF" />
                <Text style={styles.buttonText}>Gestionar solicitudes</Text>
              </Pressable>
              <Pressable style={[styles.button, { marginBottom: 16 }]} onPress={() => navigation.navigate('HistorialEntregas')} accessibilityRole="button">
                <Ionicons name="time-outline" size={22} color="#FFFFFF" />
                <Text style={styles.buttonText}>Historial de entregas</Text>
              </Pressable>
              <Pressable
                style={[styles.button, { marginBottom: 16 }]}
                onPress={() => navigation.navigate('PublicarObjeto')}
                accessibilityRole="button"
              >
                <Ionicons
                  name="add-circle-outline"
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.buttonText}>
                  Publicar objeto
                </Text>
              </Pressable>

              <Pressable
                style={[styles.button, { marginBottom: 16 }]}
                onPress={() => navigation.navigate('BuscarObjetos')}
                accessibilityRole="button"
              >
                <Ionicons
                  name="search-outline"
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.buttonText}>
                  Ver objetos publicados
                </Text>
              </Pressable>
            </>
          )}

          {/* Finaliza la sesión y regresa al login. */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.8 },
            ]}
            onPress={cerrarSesion}
            accessibilityRole="button"
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Cerrar sesión
            </Text>
          </Pressable>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}

// Estilos provisionales para las pruebas de sesión.
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#003B71',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#003B71',
  },

  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#172B4D',
    marginTop: 12,
    textAlign: 'center',
  },

  email: {
    fontSize: 14,
    color: '#475569',
    marginTop: 6,
    textAlign: 'center',
  },

  roleContainer: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },

  role: {
    color: '#003B71',
    fontWeight: '600',
    fontSize: 14,
  },

  success: {
    color: '#15803D',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 24,
    textAlign: 'center',
  },

  description: {
    color: '#475569',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 24,
  },

  button: {
    flexDirection: 'row',
    backgroundColor: '#003B71',
    borderRadius: 12,
    minHeight: 52,
    padding: 12,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

});
