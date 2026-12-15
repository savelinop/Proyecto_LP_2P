import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiarEstado } from '../src/services/gestionSolicitudes.mjs';

const pendiente = { estado: 'pendiente', cedula: '0000000001' };

test('aprueba y rechaza una solicitud pendiente sin mutarla', () => {
  assert.equal(cambiarEstado(pendiente, 'aprobar').estado, 'aprobada');
  assert.equal(cambiarEstado(pendiente, 'rechazar').estado, 'rechazada');
  assert.equal(pendiente.estado, 'pendiente');
});

test('impide entregar pendientes o solicitudes con cédula distinta', () => {
  assert.throws(() => cambiarEstado(pendiente, 'entregar', pendiente.cedula), /aprobar/);
  const aprobada = cambiarEstado(pendiente, 'aprobar');
  assert.throws(() => cambiarEstado(aprobada, 'entregar', '0000000002'), /no coincide/);
});

test('registra fecha de entrega e impide una segunda entrega', () => {
  const aprobada = cambiarEstado(pendiente, 'aprobar');
  const fecha = '2026-12-15T03:00:00.000Z';
  const entregada = cambiarEstado(aprobada, 'entregar', pendiente.cedula, fecha);
  assert.equal(entregada.estado, 'entregada');
  assert.equal(entregada.fecha_entrega, fecha);
  assert.throws(() => cambiarEstado(entregada, 'entregar', pendiente.cedula), /aprobar/);
});
