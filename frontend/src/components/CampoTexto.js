// Responsable: Geovanny Diaz
import { View, Text, TextInput, StyleSheet } from 'react-native';

import { COLORS, SPACING, FONT_SIZE, RADIUS, UI } from '../styles/theme';

// Campo de texto con etiqueta y mensaje de error.
export default function CampoTexto({ etiqueta, error, multiline, ...props }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>

      <TextInput
        style={[
          styles.entrada,
          multiline && styles.areaTexto,
          !!error && styles.entradaError,
        ]}
        placeholderTextColor={COLORS.textSecondary}
        accessibilityLabel={etiqueta}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
      />

      {!!error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  campo: {
    marginBottom: SPACING.md,
  },
  etiqueta: {
    fontSize: FONT_SIZE.small,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  entrada: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.medium,
    backgroundColor: COLORS.white,
    minHeight: UI.minTouchSize,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.body,
    color: COLORS.text,
  },
  areaTexto: {
    minHeight: 100,
  },
  entradaError: {
    borderColor: COLORS.error,
  },
  error: {
    color: COLORS.error,
    fontSize: FONT_SIZE.small,
    marginTop: SPACING.xs,
  },
});
