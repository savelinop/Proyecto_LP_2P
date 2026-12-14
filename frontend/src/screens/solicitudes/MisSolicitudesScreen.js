
import { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Contextos compartidos del proyecto.
import { useAuth } from '../../context/AuthContext';
import { useSolicitudes } from '../../context/SolicitudesContext';

// Define la apariencia y significado de cada estado.
// Se utilizan colores, textos e iconos para mejorar la accesibilidad.
const ESTADOS = {
  pendiente: {
    nombre: 'Pendiente',
    color: '#92400E',
    fondo: '#FEF3C7',
    icono: 'time-outline',
    mensaje: 'Tu solicitud está pendiente de revisión.',
  },

  aprobada: {
    nombre: 'Aprobada',
    color: '#15803D',
    fondo: '#DCFCE7',
    icono: 'checkmark-circle-outline',
    mensaje: 'Tu solicitud fue aprobada. Consulta con la administración cómo retirar tu objeto.',
  },

  rechazada: {
    nombre: 'Rechazada',
    color: '#B91C1C',
    fondo: '#FEE2E2',
    icono: 'close-circle-outline',
    mensaje: 'Tu solicitud no fue aprobada.',
  },

  entregada: {
    nombre: 'Entregada',
    color: '#1769AA',
    fondo: '#DBEAFE',
    icono: 'checkmark-done-outline',
    mensaje: 'La entrega de tu objeto ha sido registrada.',
  },
};

// Opciones disponibles para filtrar las solicitudes.
const FILTROS = [
  { valor: 'todas', nombre: 'Todas' },
  { valor: 'pendiente', nombre: 'Pendientes' },
  { valor: 'aprobada', nombre: 'Aprobadas' },
  { valor: 'rechazada', nombre: 'Rechazadas' },
  { valor: 'entregada', nombre: 'Entregadas' },
];

// Convierte la fecha almacenada a un formato legible.
function formatearFecha(valor) {
  const fecha = new Date(valor);

  // Evita mostrar una fecha incorrecta.
  if (!valor || Number.isNaN(fecha.getTime())) {
    return 'Fecha no disponible';
  }

  return fecha.toLocaleDateString('es-EC', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Pantalla de consulta y seguimiento de solicitudes.
export default function MisSolicitudesScreen() {

  // Obtiene el usuario autenticado.
  const { usuario } = useAuth();

  // Recupera la operación de lectura del contexto.
  const { consultarMisSolicitudes } = useSolicitudes();

  // Almacena el filtro seleccionado por el estudiante.
  const [filtro, setFiltro] = useState('todas');

  // Obtiene únicamente las solicitudes del usuario actual.
  const misSolicitudes =
    usuario?.rol === 'estudiante'
      ? consultarMisSolicitudes(usuario.id_usuario)
      : [];

  // Filtra las solicitudes según el estado seleccionado.
  const solicitudesFiltradas = misSolicitudes.filter(
    solicitud =>
      filtro === 'todas' ||
      solicitud.estado === filtro
  );

  // Obtiene la cantidad de solicitudes pendientes.
  const pendientes = misSolicitudes.filter(
    solicitud => solicitud.estado === 'pendiente'
  ).length;

  // Renderiza cada solicitud mediante una tarjeta.
  const renderSolicitud = ({ item }) => {

    // Obtiene la configuración visual del estado actual.
    const estado = ESTADOS[item.estado] || {
      nombre: 'Desconocido',
      color: '#475569',
      fondo: '#E2E8F0',
      icono: 'help-circle-outline',
      mensaje: 'El estado de esta solicitud no está disponible.',
    };

    return (
      <View style={styles.card}>

        {/* Información principal del objeto. */}
        <View style={styles.cardHeader}>

          <View style={styles.objectIcon}>
            <Ionicons
              name="cube-outline"
              size={27}
              color="#003B71"
            />
          </View>

          <View style={styles.objectInfo}>

            <Text style={styles.objectName}>
              {item.objeto || 'Objeto no disponible'}
            </Text>

            <Text style={styles.requestId}>
              Solicitud N.º {item.id_solicitud}
            </Text>

          </View>

        </View>

        {/* Fecha de creación de la solicitud. */}
        <View style={styles.dateContainer}>

          <Ionicons
            name="calendar-outline"
            size={18}
            color="#475569"
          />

          <Text style={styles.dateText}>
            {formatearFecha(item.fecha_solicitud)}
          </Text>

        </View>

        <View style={styles.divider} />

        {/* Estado mediante texto, color e icono. */}
        <View
          style={[
            styles.statusContainer,
            { backgroundColor: estado.fondo },
          ]}
        >

          <Ionicons
            name={estado.icono}
            size={19}
            color={estado.color}
          />

          <Text style={[
            styles.statusText,
            { color: estado.color },
          ]}>
            {estado.nombre}
          </Text>

        </View>

        {/* Explica al estudiante el significado del estado. */}
        <Text style={styles.statusMessage}>
          {estado.mensaje}
        </Text>

      </View>
    );
  };

  // Encabezado con el resumen y los filtros.
  const renderEncabezado = () => (
    <View>

      <Text style={styles.title}>
        Mis solicitudes
      </Text>

      <Text style={styles.description}>
        Consulta el estado de recuperación de tus objetos.
      </Text>

      {/* Resumen de las solicitudes del estudiante. */}
      <View style={styles.summary}>

        <View style={styles.summaryInfo}>

          <Text style={styles.summaryLabel}>
            Solicitudes realizadas
          </Text>

          <Text style={styles.summaryNumber}>
            {misSolicitudes.length}
          </Text>

          <Text style={styles.summaryLabel}>
            Pendientes de revisión: {pendientes}
          </Text>

        </View>

        <Ionicons
          name="clipboard-outline"
          size={48}
          color="#FFFFFF"
        />

      </View>

      <Text style={styles.filterTitle}>
        Filtrar por estado
      </Text>

      {/* Permite recorrer horizontalmente los filtros. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >

        {FILTROS.map(opcion => {

          const seleccionado =
            filtro === opcion.valor;

          return (
            <Pressable
              key={opcion.valor}
              onPress={() => setFiltro(opcion.valor)}
              style={[
                styles.filterButton,
                seleccionado && styles.filterActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{
                selected: seleccionado,
              }}
            >

              <Text style={[
                styles.filterText,
                seleccionado && styles.filterTextActive,
              ]}>
                {opcion.nombre}
              </Text>

            </Pressable>
          );
        })}

      </ScrollView>

      {/* Informa cuántos resultados coinciden con el filtro. */}
      <Text
        style={styles.results}
        accessibilityLiveRegion="polite"
      >
        {solicitudesFiltradas.length}{' '}
        {solicitudesFiltradas.length === 1
          ? 'solicitud encontrada'
          : 'solicitudes encontradas'}
      </Text>

    </View>
  );

  // Se muestra cuando no existen solicitudes o resultados.
  const renderVacio = () => (
    <View style={styles.emptyContainer}>

      <View style={styles.emptyIcon}>
        <Ionicons
          name="file-tray-outline"
          size={45}
          color="#003B71"
        />
      </View>

      <Text style={styles.emptyTitle}>
        {misSolicitudes.length === 0
          ? 'Aún no tienes solicitudes'
          : 'No se encontraron solicitudes'}
      </Text>

      <Text style={styles.emptyDescription}>
        {misSolicitudes.length === 0
          ? 'Cuando solicites la recuperación de un objeto, podrás consultar su estado aquí.'
          : 'No tienes solicitudes con el estado seleccionado.'}
      </Text>

      {/* Permite recuperar todos los resultados. */}
      {filtro !== 'todas' && (
        <Pressable
          style={styles.clearButton}
          onPress={() => setFiltro('todas')}
          accessibilityRole="button"
        >
          <Text style={styles.clearText}>
            Ver todas las solicitudes
          </Text>
        </Pressable>
      )}

    </View>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['left', 'right', 'bottom']}
    >

      {/* FlatList muestra las solicitudes de forma eficiente. */}
      <FlatList
        data={solicitudesFiltradas}
        keyExtractor={item =>
          String(item.id_solicitud)
        }
        renderItem={renderSolicitud}
        ListHeaderComponent={renderEncabezado()}
        ListEmptyComponent={renderVacio}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />

    </SafeAreaView>
  );
}

// Estilos locales consistentes con nuestras otras pantallas.
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },

  content: {
    padding: 20,
    paddingBottom: 32,
  },

  // Jerarquía visual del encabezado.
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#003B71',
  },

  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 20,
  },

  // Tarjeta de resumen general.
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#003B71',
    borderRadius: 16,
    padding: 20,
    gap: 12,
    marginBottom: 24,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryLabel: {
    fontSize: 14,
    color: '#FFFFFF',
  },

  summaryNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 6,
  },

  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#172B4D',
    marginBottom: 12,
  },

  filters: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },

  // Mantiene un tamaño táctil adecuado para los filtros.
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 24,
    minHeight: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },

  filterActive: {
    backgroundColor: '#003B71',
    borderColor: '#003B71',
  },

  filterText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },

  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  results: {
    fontSize: 13,
    color: '#475569',
    marginVertical: 12,
  },

  // Tarjeta individual de cada solicitud.
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  objectIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#E8F0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  objectInfo: {
    flex: 1,
  },

  objectName: {
    fontSize: 18,
    color: '#172B4D',
    fontWeight: 'bold',
  },

  requestId: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },

  dateText: {
    color: '#475569',
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },

  // Indicador visual del estado de recuperación.
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },

  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },

  statusMessage: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginTop: 12,
  },

  // Estado vacío cuando no existen resultados.
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },

  emptyIcon: {
    backgroundColor: '#E8F0FA',
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 18,
    color: '#172B4D',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  emptyDescription: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
  },

  clearButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },

  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#003B71',
  },

});
