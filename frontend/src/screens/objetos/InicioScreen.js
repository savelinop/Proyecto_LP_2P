// Responsable: Geovanny Diaz
// Pantalla principal del estudiante.
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { useObjetos } from '../../context/ObjetosContext';
import { filtrarObjetos } from '../../services/objetosService';
import Boton from '../../components/Boton';
import TarjetaObjeto from '../../components/TarjetaObjeto';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../../styles/theme';

export default function InicioScreen({ navigation }) {
  const { usuario, cerrarSesion } = useAuth();
  const { objetos } = useObjetos();

  // Muestra los tres hallazgos más recientes.
  const recientes = filtrarObjetos(objetos).slice(0, 3);

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.encabezado}>
          <Text style={styles.saludo}>Hola, {usuario?.nombre}</Text>
          <Text style={styles.subtitulo}>
            ¿Perdiste algo en el campus? Búscalo aquí.
          </Text>
        </View>

        <View style={styles.acciones}>
          <Boton
            titulo="Buscar objetos"
            icono="search-outline"
            onPress={() => navigation.navigate('BuscarObjetos')}
          />
          <Boton
            titulo="Mis solicitudes"
            icono="clipboard-outline"
            onPress={() => navigation.navigate('MisSolicitudes')}
            secundario
          />
        </View>

        <Text style={styles.seccion}>Encontrados recientemente</Text>

        {recientes.map(objeto => (
          <TarjetaObjeto
            key={objeto.id_objeto}
            objeto={objeto}
            onPress={() =>
              navigation.navigate('DetalleObjeto', {
                id_objeto: objeto.id_objeto,
              })
            }
          />
        ))}

        <Boton
          titulo="Cerrar sesión"
          icono="log-out-outline"
          onPress={cerrarSesion}
          secundario
        />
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
  encabezado: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.large,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  saludo: {
    fontSize: FONT_SIZE.title,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  subtitulo: {
    fontSize: FONT_SIZE.body,
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  acciones: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  seccion: {
    fontSize: FONT_SIZE.subtitle,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
});
