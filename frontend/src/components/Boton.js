// Responsable: Geovanny Diaz
import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, FONT_SIZE, RADIUS, UI } from '../styles/theme';

// Botón reutilizable. La variante secundaria usa solo el borde.
export default function Boton({ titulo, icono, onPress, secundario = false }) {
  const color = secundario ? COLORS.primary : COLORS.white;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.boton,
        secundario && styles.secundario,
        pressed && styles.presionado,
      ]}
      onPress={onPress}
      accessibilityRole="button"
    >
      {icono && <Ionicons name={icono} size={20} color={color} />}

      <Text style={[styles.texto, { color }]}>{titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    minHeight: UI.minTouchSize,
    padding: SPACING.md,
    borderRadius: RADIUS.medium,
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  secundario: {
    backgroundColor: COLORS.white,
  },
  presionado: {
    opacity: 0.8,
  },
  texto: {
    fontSize: FONT_SIZE.body,
    fontWeight: '600',
  },
});
