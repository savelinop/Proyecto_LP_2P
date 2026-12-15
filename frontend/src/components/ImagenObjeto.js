// Responsable: Geovanny Diaz
import { View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { obtenerCategoria } from '../services/objetosService';
import { COLORS, RADIUS } from '../styles/theme';

// Muestra la foto del objeto o el icono de su categoría.
export default function ImagenObjeto({ objeto, style, tamanoIcono = 32 }) {
  if (objeto.foto) {
    return (
      <Image
        // Las fotos publicadas son una ruta; las de prueba, un recurso local.
        source={
          typeof objeto.foto === 'string' ? { uri: objeto.foto } : objeto.foto
        }
        style={[styles.imagen, style]}
        resizeMode="contain"
        accessibilityLabel={`Fotografía de ${objeto.nombre}`}
      />
    );
  }

  return (
    <View style={[styles.imagen, styles.marcador, style]}>
      <Ionicons
        name={obtenerCategoria(objeto.categoria).icono}
        size={tamanoIcono}
        color={COLORS.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  imagen: {
    borderRadius: RADIUS.medium,
    backgroundColor: '#E8F0FA',
  },
  marcador: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
