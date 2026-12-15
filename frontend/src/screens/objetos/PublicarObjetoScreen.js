// Responsable: Geovanny Diaz
// ESCRITURA: publicación de un objeto encontrado (administrador).
import { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { useAuth } from '../../context/AuthContext';
import { useObjetos } from '../../context/ObjetosContext';
import {
  validarObjeto,
  validarFoto,
} from '../../services/objetosService';
import Boton from '../../components/Boton';
import CampoTexto from '../../components/CampoTexto';
import CampoFecha from '../../components/CampoFecha';
import SelectorCategoria from '../../components/SelectorCategoria';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../../styles/theme';

const FORMULARIO_VACIO = {
  nombre: '',
  descripcion: '',
  categoria: '',
  lugar_encontrado: '',
  fecha_encontrado: '',
};

export default function PublicarObjetoScreen({ navigation }) {
  const { usuario } = useAuth();
  const { publicarObjeto } = useObjetos();

  const [datos, setDatos] = useState(FORMULARIO_VACIO);
  const [foto, setFoto] = useState(null);
  const [errores, setErrores] = useState({});
  const [publicado, setPublicado] = useState(null);

  if (usuario?.rol !== 'administrador') {
    return (
      <Text style={styles.restringido}>
        Solo el administrador puede publicar objetos.
      </Text>
    );
  }

  const actualizar = (campo, valor) => {
    setDatos(prev => ({ ...prev, [campo]: valor }));
    setErrores(prev => ({ ...prev, [campo]: '' }));
    setPublicado(null);
  };

  // Obtiene la foto desde la cámara o la galería.
  const obtenerFoto = async (desdeCamara) => {
    try {
      if (desdeCamara) {
        const permiso = await ImagePicker.requestCameraPermissionsAsync();

        if (!permiso.granted) {
          setErrores(prev => ({
            ...prev,
            foto: 'Permite el acceso a la cámara para tomar la foto.',
          }));
          return;
        }
      }

      const abrir = desdeCamara
        ? ImagePicker.launchCameraAsync
        : ImagePicker.launchImageLibraryAsync;

      // La calidad menor a 1 reduce el peso de la imagen.
      const resultado = await abrir({ mediaTypes: ['images'], quality: 0.7 });

      if (resultado.canceled) {
        return;
      }

      const imagen = resultado.assets[0];
      const error = validarFoto(imagen);

      if (!error) {
        setFoto(imagen);
        setPublicado(null);
      }

      setErrores(prev => ({ ...prev, foto: error }));
    } catch {
      setErrores(prev => ({
        ...prev,
        foto: 'No se pudo obtener la fotografía. Inténtalo nuevamente.',
      }));
    }
  };

  const publicar = () => {
    const nuevosErrores = validarObjeto(datos, foto);
    setErrores(nuevosErrores);

    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    const objeto = publicarObjeto({
      id_administrador: usuario.id_usuario,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      categoria: datos.categoria,
      lugar_encontrado: datos.lugar_encontrado.trim(),
      fecha_encontrado: datos.fecha_encontrado,
      foto: foto.uri,
    });

    setPublicado(objeto);
    setDatos(FORMULARIO_VACIO);
    setFoto(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.titulo}>Publicar objeto encontrado</Text>

          <Text style={styles.etiqueta}>Fotografía del objeto</Text>

          {foto && (
            <Image
              source={{ uri: foto.uri }}
              style={styles.vistaPrevia}
              resizeMode="contain"
              accessibilityLabel="Fotografía seleccionada"
            />
          )}

          <View style={styles.botonesFoto}>
            {Platform.OS !== 'web' && (
              <Boton
                titulo="Tomar foto"
                icono="camera-outline"
                onPress={() => obtenerFoto(true)}
                secundario
              />
            )}
            <Boton
              titulo="Elegir de la galería"
              icono="image-outline"
              onPress={() => obtenerFoto(false)}
              secundario
            />
          </View>

          {!!errores.foto && (
            <Text style={styles.error} accessibilityRole="alert">
              {errores.foto}
            </Text>
          )}

          <CampoTexto
            etiqueta="Nombre del objeto"
            value={datos.nombre}
            onChangeText={valor => actualizar('nombre', valor)}
            placeholder="Ej. Mochila negra"
            maxLength={150}
            error={errores.nombre}
          />

          <CampoTexto
            etiqueta="Descripción"
            value={datos.descripcion}
            onChangeText={valor => actualizar('descripcion', valor)}
            placeholder="Color, marca y características..."
            multiline
            error={errores.descripcion}
          />

          <Text style={styles.etiqueta}>Categoría</Text>
          <SelectorCategoria
            valor={datos.categoria}
            onChange={valor => actualizar('categoria', valor)}
          />
          {!!errores.categoria && (
            <Text style={styles.error} accessibilityRole="alert">
              {errores.categoria}
            </Text>
          )}

          <View style={styles.separador} />

          <CampoTexto
            etiqueta="Lugar donde se encontró"
            value={datos.lugar_encontrado}
            onChangeText={valor => actualizar('lugar_encontrado', valor)}
            placeholder="Ej. Biblioteca Central"
            maxLength={150}
            error={errores.lugar_encontrado}
          />

          <CampoFecha
            etiqueta="Fecha en que se encontró"
            valor={datos.fecha_encontrado}
            onChange={valor => actualizar('fecha_encontrado', valor)}
            error={errores.fecha_encontrado}
          />

          <Boton
            titulo="Publicar objeto"
            icono="cloud-upload-outline"
            onPress={publicar}
          />

          {/* Confirmación visible en cualquier plataforma. */}
          {publicado && (
            <View style={styles.exito}>
              <Text style={styles.textoExito} accessibilityRole="alert">
                “{publicado.nombre}” se publicó correctamente.
              </Text>
              <Boton
                titulo="Ver objetos publicados"
                onPress={() => navigation.navigate('BuscarObjetos')}
                secundario
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  titulo: {
    fontSize: FONT_SIZE.title,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  etiqueta: {
    fontSize: FONT_SIZE.small,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  vistaPrevia: {
    width: '100%',
    height: 180,
    borderRadius: RADIUS.medium,
    marginBottom: SPACING.sm,
  },
  botonesFoto: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  separador: {
    height: SPACING.md,
  },
  error: {
    color: COLORS.error,
    fontSize: FONT_SIZE.small,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  exito: {
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  textoExito: {
    color: COLORS.success,
    fontSize: FONT_SIZE.body,
    fontWeight: '600',
    textAlign: 'center',
  },
  restringido: {
    textAlign: 'center',
    padding: SPACING.xl,
    color: COLORS.textSecondary,
  },
});
