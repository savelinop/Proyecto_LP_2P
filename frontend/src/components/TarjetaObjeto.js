// Responsable: Geovanny Diaz
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ImagenObjeto from './ImagenObjeto';
import { obtenerCategoria } from '../services/objetosService';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../styles/theme';

// Resumen de un objeto encontrado dentro de una lista.
export default function TarjetaObjeto({ objeto, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.tarjeta, pressed && { opacity: 0.8 }]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalle de ${objeto.nombre}`}
    >
      <ImagenObjeto objeto={objeto} style={styles.imagen} />

      <View style={styles.informacion}>
        <Text style={styles.nombre}>{objeto.nombre}</Text>

        <Text style={styles.detalle}>
          {obtenerCategoria(objeto.categoria).nombre}
        </Text>

        <Text style={styles.detalle}>{objeto.lugar_encontrado}</Text>

        <Text style={styles.detalle}>{objeto.fecha_encontrado}</Text>
      </View>

      <Ionicons name="chevron-forward" size={22} color={COLORS.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.medium,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  imagen: {
    width: 72,
    height: 72,
  },
  informacion: {
    flex: 1,
  },
  nombre: {
    fontSize: FONT_SIZE.subtitle,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  detalle: {
    fontSize: FONT_SIZE.small,
    color: COLORS.textSecondary,
  },
});
