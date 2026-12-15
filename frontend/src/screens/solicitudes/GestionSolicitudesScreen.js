import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSolicitudes } from '../../context/SolicitudesContext';
import { COLORS } from '../../styles/theme';

export default function GestionSolicitudesScreen({ route }) {
  const { solicitudes, gestionarSolicitud, cargarSolicitudesDemo } = useSolicitudes();
  const historial = route.name === 'HistorialEntregas';
  const [filtro, setFiltro] = useState('pendiente');
  const [seleccion, setSeleccion] = useState(null);
  const [cedula, setCedula] = useState('');
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const visibles = historial
    ? solicitudes.filter(s => s.estado === 'entregada').sort((a, b) => b.fecha_entrega.localeCompare(a.fecha_entrega))
    : solicitudes.filter(s => filtro === 'todas' || s.estado === filtro);
  const estados = [['pendiente', 'Pendientes'], ['aprobada', 'Aprobadas'], ['rechazada', 'Rechazadas'], ['todas', 'Todas']];

  function seleccionar(id) {
    setSeleccion(id === seleccion ? null : id);
    setCedula('');
    setError('');
  }
  function aplicar(id, accion) {
    try {
      const actualizada = gestionarSolicitud(id, accion, cedula);
      setAviso('Solicitud #' + id + ': ' + actualizada.estado + '.');
      setError('');
      setCedula('');
      setSeleccion(null);
      setFiltro(actualizada.estado === 'entregada' ? 'todas' : actualizada.estado);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{historial ? 'Historial de entregas' : 'Gestionar solicitudes'}</Text>
      <Text style={styles.secondary}>Datos de demostración. Los cambios se conservan mientras la app está abierta.</Text>
      {!historial && (
        <>
          {solicitudes.length === 0 && <Boton texto="Cargar solicitudes ficticias" onPress={cargarSolicitudesDemo} />}
          <View style={styles.row}>
            {estados.map(([valor, etiqueta]) => (
              <Boton key={valor} texto={etiqueta} activo={filtro === valor} onPress={() => { setFiltro(valor); setSeleccion(null); setCedula(''); setError(''); }} />
            ))}
          </View>
          {aviso ? <Text accessibilityLiveRegion="polite" style={styles.success}>{aviso}</Text> : null}
        </>
      )}
      {visibles.length === 0 && (
        <Text style={styles.secondary}>{historial ? 'Aún no hay entregas registradas.' : 'No hay solicitudes en este estado.'}</Text>
      )}
      {visibles.map(s => (
        <View key={s.id_solicitud} style={styles.card}>
          <Text style={styles.heading}>{s.objeto}</Text>
          <Text style={styles.secondary}>Solicitud #{s.id_solicitud} · {s.estado}</Text>
          <Text>{historial ? 'Recibió: ' : 'Solicitante: '}{s.nombre_completo}</Text>
          {historial ? (
            <Text>Fecha de entrega: {new Date(s.fecha_entrega).toLocaleString('es-EC')}</Text>
          ) : (
            <>
              <Boton texto={seleccion === s.id_solicitud ? 'Ocultar detalle' : 'Ver detalle'} onPress={() => seleccionar(s.id_solicitud)} />
              {seleccion === s.id_solicitud && (
                <>
                  <Text>Descripción: {s.descripcion}</Text>
                  <Text>Lugar de pérdida: {s.lugar_perdida}</Text>
                  <Text>Fecha de pérdida: {s.fecha_perdida}</Text>
                  {s.foto_cedula ? <Image accessibilityLabel="Foto de verificación" source={{ uri: s.foto_cedula }} style={styles.image} resizeMode="contain" /> : null}
                  {s.demo && <Text style={styles.secondary}>Cédula ficticia para la prueba: {s.cedula}</Text>}
                  {s.estado === 'pendiente' && (
                    <View style={styles.row}>
                      <Boton texto="Aprobar" onPress={() => aplicar(s.id_solicitud, 'aprobar')} />
                      <Boton texto="Rechazar" onPress={() => aplicar(s.id_solicitud, 'rechazar')} />
                    </View>
                  )}
                  {s.estado === 'aprobada' && (
                    <>
                      <TextInput accessibilityLabel="Cédula del receptor" placeholder="Cédula del receptor" value={cedula} onChangeText={setCedula} maxLength={10} keyboardType="number-pad" style={styles.input} />
                      <Boton texto="Registrar entrega" onPress={() => aplicar(s.id_solicitud, 'entregar')} />
                    </>
                  )}
                  {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
                </>
              )}
            </>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

function Boton({ texto, onPress, activo = true }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, !activo && styles.inactive]}>
      <Text style={activo ? styles.buttonText : styles.inactiveText}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.background },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  heading: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  secondary: { color: COLORS.textSecondary },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: COLORS.white, padding: 16, gap: 8, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  button: { minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 14, backgroundColor: COLORS.primary, borderRadius: 8 },
  inactive: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  buttonText: { color: COLORS.white, fontWeight: '600' },
  inactiveText: { color: COLORS.primary, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12 },
  image: { width: '100%', height: 140 },
  error: { color: COLORS.error },
  success: { color: COLORS.success },
});
