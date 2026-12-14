
import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Importa el contexto de autenticación compartido.
import { useAuth } from '../../context/AuthContext';

// Pantalla de inicio de sesión.
export default function LoginScreen({ navigation }) {

  // Obtiene la función de autenticación del contexto.
  const { iniciarSesion: autenticar } = useAuth();

  // Almacena los datos ingresados por el usuario.
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');

  // Controla la visibilidad de la contraseña.
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // Almacena los errores de validación.
  const [errores, setErrores] = useState({});

  // Almacena los mensajes de autenticación.
  const [mensaje, setMensaje] = useState('');

  // Valida los datos e inicia la sesión simulada.
  const iniciarSesion = () => {

    const nuevosErrores = {};

    // Comprueba que el correo no esté vacío.
    if (!correo.trim()) {
      nuevosErrores.correo =
        'Ingresa tu correo institucional.';

    // Valida que el correo pertenezca al dominio de ESPOL.
    } else if (
      !/^[^\s@]+@espol\.edu\.ec$/.test(
        correo.trim().toLowerCase()
      )
    ) {
      nuevosErrores.correo =
        'Utiliza un correo terminado en @espol.edu.ec.';
    }

    // Comprueba que se haya ingresado una contraseña.
    if (!password.trim()) {
      nuevosErrores.password = 'Ingresa tu contraseña.';
    }

    // Actualiza los errores mostrados en la interfaz.
    setErrores(nuevosErrores);
    setMensaje('');

    // Detiene la autenticación si existen errores.
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    // Comprueba las credenciales mediante el contexto.
    const resultado = autenticar(correo, password);

    // Informa al usuario si las credenciales son incorrectas.
    if (!resultado.ok) {
      setMensaje(resultado.mensaje);
      return;
    }

    // Si la autenticación es correcta, AppNavigator
    // mostrará automáticamente las pantallas de la sesión.

  };

  // Renderiza la interfaz de inicio de sesión.
  return (
    <SafeAreaView style={styles.container}>

      {/* Evita que el teclado cubra el formulario. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* Encabezado e identidad de la aplicación. */}
          <View style={styles.header}>

            <View style={styles.logo}>
              <Ionicons
                name="search-outline"
                size={36}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.appName}>
              ESPOL Lost & Found
            </Text>

            <Text style={styles.tagline}>
              Encuentra lo que perdiste
            </Text>

          </View>

          {/* Tarjeta que contiene el formulario. */}
          <View style={styles.card}>

            <Text style={styles.title}>
              Bienvenido
            </Text>

            <Text style={styles.description}>
              Inicia sesión para continuar.
            </Text>

            {/* Campo del correo institucional. */}
            <Text style={styles.label}>
              Correo institucional
            </Text>

            <View style={[
              styles.inputContainer,
              errores.correo && styles.inputError,
            ]}>

              <Ionicons
                name="mail-outline"
                size={20}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="usuario@espol.edu.ec"
                placeholderTextColor="#64748B"
                value={correo}
                onChangeText={setCorreo}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                accessibilityLabel="Correo institucional"
              />

            </View>

            {/* Muestra el error debajo del campo correspondiente. */}
            {!!errores.correo && (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
              >
                {errores.correo}
              </Text>
            )}

            {/* Campo de contraseña. */}
            <Text style={styles.label}>
              Contraseña
            </Text>

            <View style={[
              styles.inputContainer,
              errores.password && styles.inputError,
            ]}>

              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#64748B"
              />

              <TextInput
                style={styles.input}
                placeholder="Ingresa tu contraseña"
                placeholderTextColor="#64748B"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!mostrarPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                accessibilityLabel="Contraseña"
              />

              {/* Permite mostrar u ocultar la contraseña. */}
              <Pressable
                style={styles.eyeButton}
                onPress={() =>
                  setMostrarPassword(prev => !prev)
                }
                accessibilityRole="button"
                accessibilityLabel={
                  mostrarPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
              >

                <Ionicons
                  name={
                    mostrarPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={22}
                  color="#475569"
                />

              </Pressable>

            </View>

            {/* Muestra los errores de la contraseña. */}
            {!!errores.password && (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
              >
                {errores.password}
              </Text>
            )}

            {/* Botón principal del formulario. */}
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={iniciarSesion}
              accessibilityRole="button"
            >

              <Text style={styles.buttonText}>
                Iniciar sesión
              </Text>

            </Pressable>

            {/* Retroalimentación de credenciales incorrectas. */}
            {!!mensaje && (
              <Text
                style={styles.feedback}
                accessibilityRole="alert"
              >
                {mensaje}
              </Text>
            )}

            <View style={styles.divider} />

            <Text style={styles.registerText}>
              ¿No tienes una cuenta?
            </Text>

            {/* Navega hacia la pantalla de registro. */}
            <Pressable
              style={styles.registerButton}
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
            >

              <Text style={styles.registerLink}>
                Crear una cuenta
              </Text>

            </Pressable>

          </View>

          <Text style={styles.footer}>
            Comunidad politécnica
          </Text>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// Estilos locales de la pantalla de inicio de sesión.
const styles = StyleSheet.create({

  // Contenedor principal.
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },

  flex: {
    flex: 1,
  },

  // Adapta el contenido al tamaño de la pantalla.
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  header: {
    alignItems: 'center',
    marginBottom: 28,
  },

  // Identidad visual de la aplicación.
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#003B71',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  appName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#003B71',
    textAlign: 'center',
  },

  tagline: {
    fontSize: 15,
    color: '#475569',
    marginTop: 6,
    textAlign: 'center',
  },

  // Tarjeta principal del formulario.
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
  },

  description: {
    fontSize: 14,
    color: '#475569',
    marginTop: 6,
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B4D',
    marginBottom: 8,
    marginTop: 8,
  },

  // Mantiene un tamaño adecuado para la interacción táctil.
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#64748B',
    borderRadius: 12,
    minHeight: 54,
    paddingHorizontal: 12,
    marginBottom: 8,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: '#172B4D',
    marginLeft: 10,
    paddingVertical: 12,
  },

  // Facilita la interacción con el icono de contraseña.
  eyeButton: {
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Identifica visualmente los campos incorrectos.
  inputError: {
    borderColor: '#B91C1C',
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginBottom: 8,
  },

  // Botón principal de inicio de sesión.
  button: {
    backgroundColor: '#003B71',
    borderRadius: 12,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    padding: 12,
  },

  // Retroalimentación visual al presionar el botón.
  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // Mensaje de error de autenticación.
  feedback: {
    color: '#B91C1C',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 24,
  },

  registerText: {
    textAlign: 'center',
    color: '#475569',
    fontSize: 14,
  },

  registerButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  registerLink: {
    color: '#003B71',
    fontSize: 15,
    fontWeight: 'bold',
  },

  footer: {
    color: '#475569',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
  },

});
