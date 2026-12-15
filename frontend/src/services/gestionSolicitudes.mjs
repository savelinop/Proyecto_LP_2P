export function cambiarEstado(solicitud, accion, cedula = '', fecha = new Date().toISOString()) {
  if (!solicitud) throw new Error('La solicitud ya no existe.');
  if (accion === 'aprobar' || accion === 'rechazar') {
    if (solicitud.estado !== 'pendiente') throw new Error('Solo se revisan solicitudes pendientes.');
    return { ...solicitud, estado: accion === 'aprobar' ? 'aprobada' : 'rechazada' };
  }
  if (accion !== 'entregar') throw new Error('Acción no válida.');
  if (solicitud.estado !== 'aprobada') throw new Error('Primero debes aprobar la solicitud.');
  const documento = String(cedula).trim();
  if (!/^\d{10}$/.test(documento) || documento !== String(solicitud.cedula).trim()) {
    throw new Error('La cédula no coincide con la solicitud.');
  }
  return { ...solicitud, estado: 'entregada', fecha_entrega: fecha };
}
