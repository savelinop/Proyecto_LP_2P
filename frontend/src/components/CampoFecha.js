// Responsable: Geovanny Diaz
import { useState } from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import CampoTexto from './CampoTexto';
import {
  esFechaValida,
  formatearFechaISO,
  leerFechaISO,
} from '../services/objetosService';
import { COLORS, SPACING, FONT_SIZE, RADIUS, UI } from '../styles/theme';

// Selector de fecha. Entrega el valor como AAAA-MM-DD.
export default function CampoFecha({ etiqueta, valor, onChange, error }) {
  const [abierto, setAbierto] = useState(false);
  const fecha = esFechaValida(valor) ? leerFechaISO(valor) : new Date();

  // El selector nativo no existe en web: se escribe la fecha.
  if (Platform.OS === 'web') {
    return (
      <CampoTexto
        etiqueta={etiqueta}
        value={valor}
        onChangeText={onChange}
        placeholder="AAAA-MM-DD"
        maxLength={10}
        error={error}
      />
    );
  }

  const cambiar = (evento, seleccionada) => {
    // En Android el selector se cierra solo.
    if (Platform.OS === 'android') {
      setAbierto(false);
    }

    if (evento.type !== 'dismissed' && seleccionada) {
      onChange(formatearFechaISO(seleccionada));
    }
  };

  // En iOS se confirma manualmente.
  const confirmar = () => {
    if (!valor) {
      onChange(formatearFechaISO(fecha));
    }

    setAbierto(false);
  };

  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>

      <Pressable
        style={[styles.boton, !!error && styles.botonError]}
        onPress={() => setAbierto(true)}
        accessibilityRole="button"
        accessibilityLabel={etiqueta}
      >
        <Text style={styles.valor}>{valor || 'Seleccionar fecha'}</Text>
        <Ionicons name="calendar-outline" size={22} color={COLORS.primary} />
      </Pressable>

      {abierto && (
        <DateTimePicker
          value={fecha}
          mode="date"
          maximumDate={new Date()}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={cambiar}
        />
      )}

      {abierto && Platform.OS === 'ios' && (
        <Pressable
          style={styles.confirmar}
          onPress={confirmar}
          accessibilityRole="button"
        >
          <Text style={styles.textoConfirmar}>Confirmar fecha</Text>
        </Pressable>
      )}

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
  boton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.medium,
    backgroundColor: COLORS.white,
    minHeight: UI.minTouchSize,
    paddingHorizontal: SPACING.md,
  },
  botonError: {
    borderColor: COLORS.error,
  },
  valor: {
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
  },
  confirmar: {
    minHeight: UI.minTouchSize,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoConfirmar: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  error: {
    color: COLORS.error,
    fontSize: FONT_SIZE.small,
    marginTop: SPACING.xs,
  },
});
