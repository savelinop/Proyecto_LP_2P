// Responsable: Geovanny Diaz
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CATEGORIAS } from '../services/objetosService';
import { COLORS, SPACING, FONT_SIZE, RADIUS, UI } from '../styles/theme';

// Botones de categoría. Con "permitirTodas" agrega la opción sin filtro.
export default function SelectorCategoria({ valor, onChange, permitirTodas }) {
  const opciones = permitirTodas
    ? [{ valor: '', nombre: 'Todas', icono: 'apps-outline' }, ...CATEGORIAS]
    : CATEGORIAS;

  return (
    <View style={styles.contenedor}>
      {opciones.map(opcion => {
        const activa = valor === opcion.valor;
        const color = activa ? COLORS.white : COLORS.textSecondary;

        return (
          <Pressable
            key={opcion.valor || 'todas'}
            style={[styles.opcion, activa && styles.activa]}
            onPress={() => onChange(opcion.valor)}
            accessibilityRole="button"
            accessibilityState={{ selected: activa }}
          >
            <Ionicons name={opcion.icono} size={16} color={color} />
            <Text style={[styles.texto, { color }]}>{opcion.nombre}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    minHeight: UI.minTouchSize,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.large,
    backgroundColor: COLORS.white,
  },
  activa: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  texto: {
    fontSize: FONT_SIZE.small,
    fontWeight: '500',
  },
});
