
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
// Importa la autenticación compartida.
import { useAuth } from '../../context/AuthContext';

// Pantalla de registro de nuevos estudiantes.
export default function RegisterScreen({ navigation }) {
    // Obtiene la función de registro del contexto.
const { registrarUsuario: registrar } = useAuth();

  // Almacena los datos ingresados en el formulario.
  const [datos, setDatos] = useState({
    nombre: '',
    correo: '',
    password: '',
    confirmarPassword: '',
  });

  // Controla la visibilidad de las contraseñas.
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  // Almacena los errores y mensajes de retroalimentación.
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  // Actualiza únicamente el campo que está siendo editado.
  const actualizarCampo = (campo, valor) => {
    setDatos(prev => ({
      ...prev,
      [campo]: valor,
    }));

    // Elimina el error anterior cuando el usuario corrige el campo.
    setErrores(prev => ({
      ...prev,
      [campo]: '',
      ...(campo === 'password' ? { confirmarPassword: '' } : {}),
    }));

    setMensaje('');
  };

  // Valida la información antes de enviarla al servidor.
  const registrarUsuario = () => {

    const nuevosErrores = {};

    // Validación del nombre completo.
    if (!datos.nombre.trim()) {
      nuevosErrores.nombre = 'Ingresa tu nombre completo.';
    }

    // Solo se permiten correos institucionales de ESPOL.
    const correo = datos.correo.trim().toLowerCase();

    if (!correo) {
      nuevosErrores.correo = 'Ingresa tu correo institucional.';
    } else if (!/^[^\s@]+@espol\.edu\.ec$/.test(correo)) {
      nuevosErrores.correo =
        'Utiliza un correo terminado en @espol.edu.ec.';
    }

    // Comprueba la longitud mínima de la contraseña.
    if (!datos.password.trim()) {
      nuevosErrores.password = 'Ingresa una contraseña.';
    } else if (datos.password.length < 8) {
      nuevosErrores.password =
        'La contraseña debe tener al menos 8 caracteres.';
    }

    // Comprueba que ambas contraseñas coincidan.
    if (!datos.confirmarPassword) {
      nuevosErrores.confirmarPassword =
        'Confirma tu contraseña.';
    } else if (
      datos.password !== datos.confirmarPassword
    ) {
      nuevosErrores.confirmarPassword =
        'Las contraseñas no coinciden.';
    }

    // Actualiza los errores visibles del formulario.
    setErrores(nuevosErrores);
    setMensaje('');

    // Detiene el registro cuando existen datos incorrectos.
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    // Temporal: la conexión con PHP se implementará después.
// Registra el estudiante mediante el servicio simulado.
const resultado = registrar({
  nombre: datos.nombre,
  correo: correo,
  password: datos.password,
});

// Comprueba si el correo ya está registrado.
if (!resultado.ok) {
  setErrores({
    correo: resultado.mensaje,
  });
  return;
}

// Informa que el registro fue exitoso.
setMensaje(resultado.mensaje);

// Limpia los datos después del registro.
setDatos({
  nombre: '',
  correo: '',
  password: '',
  confirmarPassword: '',
});
  };

  // Genera los campos del formulario evitando repetir código.
  const renderCampo = (
    campo,
    etiqueta,
    placeholder,
    icono,
    opciones = {}
  ) => (
    <View style={styles.field}>

      <Text style={styles.label}>
        {etiqueta}
      </Text>

      <View style={[
        styles.inputContainer,
        errores[campo] && styles.inputError,
      ]}>

        <Ionicons
          name={icono}
          size={20}
          color="#64748B"
        />

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#64748B"
          value={datos[campo]}
          onChangeText={valor =>
            actualizarCampo(campo, valor)
          }
          accessibilityLabel={etiqueta}
          autoCapitalize={opciones.autoCapitalize || 'none'}
          autoCorrect={false}
          keyboardType={opciones.keyboardType || 'default'}
          secureTextEntry={
            opciones.esPassword && !opciones.visible
          }
          autoComplete={opciones.autoComplete}
        />

        {/* Permite mostrar u ocultar las contraseñas. */}
        {opciones.esPassword && (
          <Pressable
            style={styles.eyeButton}
            onPress={opciones.cambiarVisibilidad}
            accessibilityRole="button"
            accessibilityLabel={
              opciones.visible
                ? `Ocultar ${etiqueta.toLowerCase()}`
                : `Mostrar ${etiqueta.toLowerCase()}`
            }
          >
            <Ionicons
              name={
                opciones.visible
                  ? 'eye-off-outline'
                  : 'eye-outline'
              }
              size={22}
              color="#475569"
            />
          </Pressable>
        )}

      </View>

      {/* Muestra el error junto al campo correspondiente. */}
      {!!errores[campo] && (
        <Text
          style={styles.errorText}
          accessibilityRole="alert"
        >
          {errores[campo]}
        </Text>
      )}

    </View>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >

      {/* Evita que el teclado oculte el formulario. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >

          {/* Encabezado de la pantalla. */}
          <View style={styles.header}>

            <View style={styles.logo}>
              <Ionicons
                name="person-add-outline"
                size={32}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.title}>
              Únete a la comunidad
            </Text>

            <Text style={styles.description}>
              Crea tu cuenta con tu correo institucional.
            </Text>

          </View>

          <View style={styles.card}>

            {/* Campo del nombre completo. */}
            {renderCampo(
              'nombre',
              'Nombre completo',
              'Nombres y apellidos',
              'person-outline',
              {
                autoCapitalize: 'words',
                autoComplete: 'name',
              }
            )}

            {/* Campo del correo institucional. */}
            {renderCampo(
              'correo',
              'Correo institucional',
              'usuario@espol.edu.ec',
              'mail-outline',
              {
                keyboardType: 'email-address',
                autoComplete: 'email',
              }
            )}

            {/* Campo de la contraseña. */}
            {renderCampo(
              'password',
              'Contraseña',
              'Crea una contraseña',
              'lock-closed-outline',
              {
                esPassword: true,
                visible: mostrarPassword,
                autoComplete: 'new-password',
                cambiarVisibilidad: () =>
                  setMostrarPassword(prev => !prev),
              }
            )}

            {/* Ayuda visible para prevenir errores. */}
            <Text style={styles.hint}>
              Mínimo 8 caracteres.
            </Text>

            {/* Campo de confirmación de contraseña. */}
            {renderCampo(
              'confirmarPassword',
              'Confirmar contraseña',
              'Repite tu contraseña',
              'lock-closed-outline',
              {
                esPassword: true,
                visible: mostrarConfirmacion,
                autoComplete: 'new-password',
                cambiarVisibilidad: () =>
                  setMostrarConfirmacion(prev => !prev),
              }
            )}

            {/* Ejecuta la validación del formulario. */}
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={registrarUsuario}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>
                Crear cuenta
              </Text>
            </Pressable>

            {!!mensaje && (
              <Text
                style={styles.feedback}
                accessibilityRole="alert"
              >
                {mensaje}
              </Text>
            )}

            <View style={styles.divider} />

            <Text style={styles.loginText}>
              ¿Ya tienes una cuenta?
            </Text>

            {/* Regresa al inicio de sesión. */}
            <Pressable
              style={styles.loginButton}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
            >
              <Text style={styles.loginLink}>
                Iniciar sesión
              </Text>
            </Pressable>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// Estilos locales consistentes con la pantalla de login.
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },

  flex: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  header: {
    alignItems: 'center',
    marginBottom: 24,
  },

  logo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#003B71',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#003B71',
    textAlign: 'center',
  },

  description: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginTop: 8,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },

  field: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B4D',
    marginBottom: 8,
  },

  // Tamaño adecuado para facilitar la interacción táctil.
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    borderWidth: 1,
    borderColor: '#64748B',
    borderRadius: 12,
    paddingHorizontal: 12,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: '#172B4D',
    marginLeft: 10,
    paddingVertical: 12,
  },

  eyeButton: {
    minWidth: 48,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  inputError: {
    borderColor: '#B91C1C',
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: 6,
  },

  hint: {
    fontSize: 13,
    color: '#475569',
    marginTop: -8,
    marginBottom: 16,
  },

  button: {
    backgroundColor: '#003B71',
    borderRadius: 12,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

 feedback: {
  color: '#15803D',
  fontSize: 14,
  textAlign: 'center',
  marginTop: 12,
},

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },

  loginText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
  },

  loginButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loginLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#003B71',
  },

});
