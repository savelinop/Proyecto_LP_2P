// Responsable: Geovanny Diaz
// LECTURA: búsqueda de objetos por categoría, lugar y fecha.
import { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useObjetos } from '../../context/ObjetosContext';
import {
  filtrarObjetos,
  esFechaValida,
} from '../../services/objetosService';
import Boton from '../../components/Boton';
import CampoTexto from '../../components/CampoTexto';
import CampoFecha from '../../components/CampoFecha';
import SelectorCategoria from '../../components/SelectorCategoria';
import TarjetaObjeto from '../../components/TarjetaObjeto';
import { COLORS, SPACING, FONT_SIZE } from '../../styles/theme';

const SIN_FILTROS = { categoria: '', lugar: '', fecha: '' };

export default function BuscarObjetosScreen({ navigation }) {
  const { objetos } = useObjetos();
  const [filtros, setFiltros] = useState(SIN_FILTROS);

  const cambiar = (campo, valor) =>
    setFiltros(prev => ({ ...prev, [campo]: valor }));

  // La fecha solo filtra cuando está completa.
  const fechaValida = esFechaValida(filtros.fecha);
  const resultados = filtrarObjetos(objetos, {
    ...filtros,
    fecha: fechaValida ? filtros.fecha : '',
  });

  const hayFiltros = Object.values(filtros).some(Boolean);

  // Se pasa como elemento para que los campos no pierdan el foco.
  const encabezado = (
    <View>
      <CampoTexto
        etiqueta="Lugar"
        value={filtros.lugar}
        onChangeText={valor => cambiar('lugar', valor)}
        placeholder="Ej. Biblioteca"
        maxLength={150}
      />

      <CampoFecha
        etiqueta="Fecha en que se encontró"
        valor={filtros.fecha}
        onChange={valor => cambiar('fecha', valor)}
        error={
          filtros.fecha && !fechaValida ? 'Usa el formato AAAA-MM-DD.' : ''
        }
      />

      <Text style={styles.etiqueta}>Categoría</Text>
      <SelectorCategoria
        valor={filtros.categoria}
        onChange={valor => cambiar('categoria', valor)}
        permitirTodas
      />

      <View style={styles.resumen}>
        <Text style={styles.resultados}>
          {resultados.length} objeto(s) disponible(s)
        </Text>

        {hayFiltros && (
          <Boton
            titulo="Limpiar filtros"
            onPress={() => setFiltros(SIN_FILTROS)}
            secundario
          />
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={resultados}
        keyExtractor={objeto => String(objeto.id_objeto)}
        renderItem={({ item }) => (
          <TarjetaObjeto
            objeto={item}
            onPress={() =>
              navigation.navigate('DetalleObjeto', {
                id_objeto: item.id_objeto,
              })
            }
          />
        )}
        ListHeaderComponent={encabezado}
        ListEmptyComponent={
          <Text style={styles.vacio}>
            No hay objetos que coincidan con tu búsqueda.
          </Text>
        }
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      />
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
  etiqueta: {
    fontSize: FONT_SIZE.small,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  resumen: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  resultados: {
    fontSize: FONT_SIZE.small,
    color: COLORS.textSecondary,
  },
  vacio: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.body,
    padding: SPACING.lg,
  },
});
