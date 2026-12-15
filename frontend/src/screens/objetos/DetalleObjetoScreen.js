// Responsable: Geovanny Diaz
// Detalle de un objeto encontrado.
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { useObjetos } from '../../context/ObjetosContext';
import { obtenerCategoria } from '../../services/objetosService';
import Boton from '../../components/Boton';
import ImagenObjeto from '../../components/ImagenObjeto';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../../styles/theme';

function Dato({ icono, etiqueta, valor }) {
  return (
    <View style={styles.dato}>
      <Ionicons name={icono} size={22} color={COLORS.primary} />
      <View style={styles.datoTexto}>
        <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
        <Text style={styles.datoValor}>{valor}</Text>
      </View>
    </View>
  );
}

export default function DetalleObjetoScreen({ navigation, route }) {
  const { usuario } = useAuth();
  const { objetos } = useObjetos();

  const objeto = objetos.find(
    item => item.id_objeto === route.params?.id_objeto
  );

  if (!objeto) {
    return <Text style={styles.noEncontrado}>Objeto no disponible.</Text>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ImagenObjeto objeto={objeto} style={styles.imagen} tamanoIcono={80} />

        <View style={styles.card}>
          <Text style={styles.nombre}>{objeto.nombre}</Text>
          <Text style={styles.descripcion}>{objeto.descripcion}</Text>

          <Dato
            icono="pricetag-outline"
            etiqueta="Categoría"
            valor={obtenerCategoria(objeto.categoria).nombre}
          />
          <Dato
            icono="location-outline"
            etiqueta="Lugar donde se encontró"
            valor={objeto.lugar_encontrado}
          />
          <Dato
            icono="calendar-outline"
            etiqueta="Fecha en que se encontró"
            valor={objeto.fecha_encontrado}
          />
        </View>

        {/* Solo los estudiantes pueden solicitar la recuperación. */}
        {usuario?.rol === 'estudiante' && (
          <Boton
            titulo="Solicitar recuperación"
            icono="document-text-outline"
            onPress={() =>
              navigation.navigate('Solicitud', {
                objeto: {
                  id_objeto: objeto.id_objeto,
                  nombre: objeto.nombre,
                },
              })
            }
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  imagen: {
    width: '100%',
    height: 220,
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.large,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  nombre: {
    fontSize: FONT_SIZE.title,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  descripcion: {
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  dato: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  datoTexto: {
    flex: 1,
  },
  datoEtiqueta: {
    fontSize: FONT_SIZE.small,
    color: COLORS.textSecondary,
  },
  datoValor: {
    fontSize: FONT_SIZE.body,
    fontWeight: '600',
    color: COLORS.text,
  },
  noEncontrado: {
    textAlign: 'center',
    padding: SPACING.xl,
    color: COLORS.textSecondary,
  },
});
