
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
  Image,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

// Contextos compartidos del proyecto.
import { useAuth } from '../../context/AuthContext';
import { useSolicitudes } from '../../context/SolicitudesContext';

// Convierte una fecha al formato utilizado por MySQL.
function formatearFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

// Pantalla de solicitud de recuperación.
export default function SolicitudScreen({ navigation, route }) {

  // Obtiene el estudiante autenticado.
  const { usuario } = useAuth();

  // Obtiene la operación de escritura de solicitudes.
  const { crearSolicitud } = useSolicitudes();

  // Recibe el objeto seleccionado desde la pantalla de Geovanny.
  const objeto = route.params?.objeto;

  // Autocompleta los datos disponibles en la sesión.
  const [datos, setDatos] = useState({
    nombre_completo: usuario?.nombre || '',
    cedula: '',
    correo_institucional: usuario?.correo || '',
    descripcion: '',
    lugar_perdida: '',
    fecha_perdida: '',
  });

  // Almacena temporalmente la fotografía seleccionada.
  const [foto, setFoto] = useState(null);

  // Controla el selector de fechas.
  const [mostrarFecha, setMostrarFecha] = useState(false);
  const [fecha, setFecha] = useState(new Date());

  // Almacena los errores de validación.
  const [errores, setErrores] = useState({});

  // Actualiza únicamente el campo que se está editando.
  const actualizarCampo = (campo, valor) => {
    setDatos(prev => ({
      ...prev,
      [campo]: valor,
    }));

    // Elimina el error cuando se modifica el campo.
    setErrores(prev => ({
      ...prev,
      [campo]: '',
    }));
  };

  // Selecciona una fotografía desde la galería.
  const seleccionarFoto = async () => {

    try {

      const resultado =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 1,
        });

      // Conserva la imagen anterior si el usuario cancela.
      if (resultado.canceled) {
        return;
      }

      const imagen = resultado.assets[0];

      // Comprueba que el archivo sea JPG o PNG.
      const formatos = ['image/jpeg', 'image/png'];

      if (!formatos.includes(imagen.mimeType)) {
        setErrores(prev => ({
          ...prev,
          foto_cedula: 'Selecciona una imagen JPG o PNG.',
        }));
        return;
      }

      // Comprueba el tamaño máximo permitido.
      if (
        typeof imagen.fileSize !== 'number' ||
        imagen.fileSize > 5 * 1024 * 1024
      ) {
        setErrores(prev => ({
          ...prev,
          foto_cedula:
            'Selecciona una imagen verificable de máximo 5 MB.',
        }));
        return;
      }

      // Guarda la imagen para mostrar una vista previa.
      setFoto(imagen);

      setErrores(prev => ({
        ...prev,
        foto_cedula: '',
      }));

    } catch (error) {

      Alert.alert(
        'No se pudo abrir la galería',
        'Inténtalo nuevamente.'
      );

    }
  };

  // Actualiza la fecha seleccionada por el usuario.
  const cambiarFecha = (evento, fechaSeleccionada) => {

    // En Android el selector se cierra automáticamente.
    if (Platform.OS === 'android') {
      setMostrarFecha(false);
    }

    // No modifica la fecha si el usuario cancela.
    if (
      evento.type === 'dismissed' ||
      !fechaSeleccionada
    ) {
      return;
    }

    setFecha(fechaSeleccionada);

    actualizarCampo(
      'fecha_perdida',
      formatearFecha(fechaSeleccionada)
    );
  };

  // Valida y registra la solicitud de recuperación.
  const enviarSolicitud = () => {

    const nuevosErrores = {};

    // Verifica que exista una sesión de estudiante.
    if (!usuario || usuario.rol !== 'estudiante') {
      Alert.alert(
        'Acceso restringido',
        'Solo los estudiantes pueden crear solicitudes.'
      );
      return;
    }

    // Comprueba que se haya seleccionado un objeto.
    if (
      !Number.isInteger(Number(objeto?.id_objeto)) ||
      Number(objeto?.id_objeto) < 1
    ) {
      Alert.alert(
        'Objeto no seleccionado',
        'Regresa y selecciona un objeto encontrado.'
      );
      return;
    }

    // Valida los campos obligatorios.
    if (!datos.nombre_completo.trim()) {
      nuevosErrores.nombre_completo =
        'Ingresa tu nombre completo.';
    }

    // Valida que la cédula tenga exactamente 10 dígitos.
    if (!/^[0-9]{10}$/.test(datos.cedula)) {
      nuevosErrores.cedula =
        'La cédula debe contener 10 dígitos.';
    }

    // Valida el dominio del correo institucional.
    if (
      !/^[^\s@]+@espol\.edu\.ec$/.test(
        datos.correo_institucional.trim().toLowerCase()
      )
    ) {
      nuevosErrores.correo_institucional =
        'Ingresa un correo institucional válido.';
    }

    // Comprueba que exista una fotografía seleccionada.
    if (!foto) {
      nuevosErrores.foto_cedula =
        'Debes adjuntar una fotografía de prueba.';
    }

    if (!datos.descripcion.trim()) {
      nuevosErrores.descripcion =
        'Describe las características del objeto.';
    }

    if (!datos.lugar_perdida.trim()) {
      nuevosErrores.lugar_perdida =
        'Ingresa el lugar aproximado de pérdida.';
    }

    // Evita seleccionar fechas posteriores al día actual.
    if (
      !datos.fecha_perdida ||
      datos.fecha_perdida > formatearFecha(new Date())
    ) {
      nuevosErrores.fecha_perdida =
        'Selecciona una fecha válida.';
    }

    setErrores(nuevosErrores);

    // Detiene el registro si existen errores.
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    // Solicita confirmación antes de guardar la información.
    Alert.alert(
      'Confirmar solicitud',
      '¿Deseas enviar la solicitud de recuperación?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Enviar',
          onPress: () => {

            // Registra la solicitud en el contexto compartido.
            const solicitud = crearSolicitud({
              ...datos,
              id_usuario: usuario.id_usuario,
              id_objeto: Number(objeto.id_objeto),
              objeto: objeto.nombre,
              nombre_completo: datos.nombre_completo.trim(),
              correo_institucional:
                datos.correo_institucional.trim().toLowerCase(),
              descripcion: datos.descripcion.trim(),
              lugar_perdida: datos.lugar_perdida.trim(),

              // URI local de la fotografía de prueba.
              foto_cedula: foto.uri,
            });

            // Comunica el resultado de la operación.
            Alert.alert(
              'Solicitud registrada',
              `Tu solicitud N.º ${solicitud.id_solicitud} está pendiente de revisión.`,
              [
                {
                  text: 'Aceptar',
                  onPress: () => navigation.goBack(),
                },
              ],
              { cancelable: false }
            );
          },
        },
      ]
    );
  };

  // Genera campos reutilizables dentro del formulario.
  const renderCampo = (
    campo,
    etiqueta,
    placeholder,
    opciones = {}
  ) => (
    <View style={styles.field}>

      <Text style={styles.label}>
        {etiqueta}
      </Text>

      <TextInput
        style={[
          styles.input,
          opciones.multiline && styles.textArea,
          errores[campo] && styles.inputError,
        ]}
        value={datos[campo]}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        onChangeText={valor =>
          actualizarCampo(
            campo,
            campo === 'cedula'
              ? valor.replace(/[^0-9]/g, '')
              : valor
          )
        }
        accessibilityLabel={etiqueta}
        {...opciones}
      />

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

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >

          {/* Encabezado e instrucciones del formulario. */}
          <Text style={styles.title}>
            Recupera tu objeto
          </Text>

          <Text style={styles.description}>
            Completa la información para verificar
            que el objeto te pertenece.
          </Text>

          {/* Muestra el objeto seleccionado. */}
          <View style={styles.objectCard}>

            <Ionicons
              name="cube-outline"
              size={32}
              color="#003B71"
            />

            <View style={styles.flex}>

              <Text style={styles.objectLabel}>
                Objeto seleccionado
              </Text>

              <Text style={styles.objectName}>
                {objeto?.nombre || 'Sin objeto seleccionado'}
              </Text>

            </View>

          </View>

          {/* Aviso de privacidad para el avance académico. */}
          <View style={styles.notice}>

            <Ionicons
              name="information-circle-outline"
              size={22}
              color="#003B71"
            />

            <Text style={styles.noticeText}>
              Demostración académica. Utiliza únicamente
              datos ficticios e imágenes de prueba.
            </Text>

          </View>

          {/* Primera sección: datos personales. */}
          <View style={styles.card}>

            <Text style={styles.sectionTitle}>
              1. Datos personales
            </Text>

            {renderCampo(
              'nombre_completo',
              'Nombre completo',
              'Nombres y apellidos',
              {
                autoCapitalize: 'words',
                maxLength: 150,
              }
            )}

            {renderCampo(
              'cedula',
              'Número de cédula',
              'Ingresa 10 dígitos',
              {
                keyboardType: 'number-pad',
                maxLength: 10,
              }
            )}

            {renderCampo(
              'correo_institucional',
              'Correo institucional',
              'usuario@espol.edu.ec',
              {
                keyboardType: 'email-address',
                autoCapitalize: 'none',
                autoCorrect: false,
                maxLength: 150,
              }
            )}

            <Text style={styles.label}>
              Fotografía de la cédula
            </Text>

            {/* Muestra una vista previa de la imagen. */}
            {foto && (
              <Image
                source={{ uri: foto.uri }}
                style={styles.preview}
                resizeMode="contain"
                accessibilityLabel="Fotografía seleccionada"
              />
            )}

            {/* Permite seleccionar o cambiar una fotografía. */}
            <Pressable
              style={styles.uploadButton}
              onPress={seleccionarFoto}
              accessibilityRole="button"
            >

              <Ionicons
                name="image-outline"
                size={30}
                color="#003B71"
              />

              <Text style={styles.actionText}>
                {foto
                  ? 'Cambiar fotografía'
                  : 'Seleccionar fotografía'}
              </Text>

              <Text style={styles.hint}>
                JPG o PNG · Máximo 5 MB
              </Text>

            </Pressable>

            {foto && (
              <Pressable
                style={styles.removeButton}
                onPress={() => {
                  setFoto(null);
                  setErrores(prev => ({
                    ...prev,
                    foto_cedula: '',
                  }));
                }}
                accessibilityRole="button"
              >
                <Text style={styles.errorText}>
                  Eliminar fotografía
                </Text>
              </Pressable>
            )}

            {!!errores.foto_cedula && (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
              >
                {errores.foto_cedula}
              </Text>
            )}

          </View>

          {/* Segunda sección: información del objeto. */}
          <View style={styles.card}>

            <Text style={styles.sectionTitle}>
              2. Información del objeto
            </Text>

            {renderCampo(
              'descripcion',
              'Descripción detallada',
              'Describe el color, modelo y características...',
              {
                multiline: true,
                textAlignVertical: 'top',
              }
            )}

            {renderCampo(
              'lugar_perdida',
              'Lugar aproximado de pérdida',
              'Ej. Biblioteca central',
              {
                maxLength: 150,
              }
            )}

            <Text style={styles.label}>
              Fecha aproximada de pérdida
            </Text>

            {/* Abre el selector nativo de fechas. */}
            <Pressable
              style={[
                styles.dateButton,
                errores.fecha_perdida && styles.inputError,
              ]}
              onPress={() => setMostrarFecha(true)}
              accessibilityRole="button"
            >

              <Text style={styles.dateText}>
                {datos.fecha_perdida
                  ? datos.fecha_perdida
                  : 'Seleccionar fecha'}
              </Text>

              <Ionicons
                name="calendar-outline"
                size={23}
                color="#003B71"
              />

            </Pressable>

            {mostrarFecha && (
              <View>

                <DateTimePicker
                  value={fecha}
                  mode="date"
                  maximumDate={new Date()}
                  display={
                    Platform.OS === 'ios'
                      ? 'spinner'
                      : 'default'
                  }
                  onChange={cambiarFecha}
                />

                {/* Permite confirmar el selector en iPhone. */}
                {Platform.OS === 'ios' && (
                  <Pressable
                    style={styles.dateConfirm}
                    onPress={() => {
                      actualizarCampo(
                        'fecha_perdida',
                        formatearFecha(fecha)
                      );
                      setMostrarFecha(false);
                    }}
                    accessibilityRole="button"
                  >
                    <Text style={styles.actionText}>
                      Confirmar fecha
                    </Text>
                  </Pressable>
                )}

              </View>
            )}

            {!!errores.fecha_perdida && (
              <Text
                style={styles.errorText}
                accessibilityRole="alert"
              >
                {errores.fecha_perdida}
              </Text>
            )}

          </View>

          {/* Ejecuta la validación y registro de la solicitud. */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.8 },
            ]}
            onPress={enviarSolicitud}
            accessibilityRole="button"
          >

            <Ionicons
              name="send-outline"
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.buttonText}>
              Enviar solicitud
            </Text>

          </Pressable>

          {/* Permite salir sin registrar la solicitud. */}
          <Pressable
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
          >
            <Text style={styles.actionText}>
              Cancelar
            </Text>
          </Pressable>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// Estilos locales de la pantalla de recuperación.
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },

  flex: {
    flex: 1,
  },

  content: {
    padding: 20,
    paddingBottom: 32,
  },

  // Jerarquía visual del encabezado.
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#003B71',
  },

  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
    marginTop: 8,
    marginBottom: 20,
  },

  // Destaca el objeto que se desea recuperar.
  objectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  objectLabel: {
    fontSize: 13,
    color: '#003B71',
  },

  objectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003B71',
    marginTop: 4,
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#E8F0FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },

  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: '#003B71',
  },

  // Agrupa los campos relacionados.
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003B71',
    marginBottom: 20,
  },

  field: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172B4D',
    marginBottom: 8,
  },

  // Mantiene un tamaño táctil adecuado.
  input: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#172B4D',
  },

  textArea: {
    minHeight: 110,
  },

  // Retroalimentación visual para datos incorrectos.
  inputError: {
    borderColor: '#B91C1C',
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: 6,
  },

  uploadButton: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },

  actionText: {
    color: '#003B71',
    fontSize: 15,
    fontWeight: '600',
  },

  hint: {
    color: '#475569',
    fontSize: 12,
    textAlign: 'center',
  },

  preview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#F4F7FB',
    marginBottom: 12,
  },

  removeButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderRadius: 12,
    minHeight: 52,
    padding: 14,
  },

  dateText: {
    fontSize: 15,
    color: '#475569',
  },

  dateConfirm: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Acción principal de la pantalla.
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#003B71',
    borderRadius: 12,
    minHeight: 54,
    padding: 14,
    gap: 10,
  },

  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  cancelButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },

});
