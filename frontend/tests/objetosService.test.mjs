import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  filtrarObjetos,
  validarObjeto,
  validarFoto,
  esFechaValida,
  formatearFechaISO,
} from '../src/services/objetosService.js';

const OBJETOS = [
  { id_objeto: 1, categoria: 'utiles', lugar_encontrado: 'Biblioteca Central', fecha_encontrado: '2026-12-01', estado: 'disponible' },
  { id_objeto: 2, categoria: 'llaves', lugar_encontrado: 'Cafetería FIEC', fecha_encontrado: '2026-12-05', estado: 'disponible' },
  { id_objeto: 3, categoria: 'llaves', lugar_encontrado: 'Biblioteca FCNM', fecha_encontrado: '2026-12-05', estado: 'entregado' },
  { id_objeto: 4, categoria: 'ropa', lugar_encontrado: 'Coliseo', fecha_encontrado: '2026-12-05', estado: 'disponible' },
];

const ids = lista => lista.map(objeto => objeto.id_objeto);

const DATOS = {
  nombre: 'Mochila azul',
  descripcion: 'Mochila con un llavero',
  categoria: 'accesorios',
  lugar_encontrado: 'Coliseo',
  fecha_encontrado: '2026-12-10',
};

const FOTO = { uri: 'file:///foto.jpg', mimeType: 'image/jpeg', fileSize: 1000 };
const HOY = '2026-12-14';

test('lists only available objects, newest first', () => {
  assert.deepEqual(ids(filtrarObjetos(OBJETOS)), [4, 2, 1]);
});

test('filters by category, partial place and exact date', () => {
  assert.deepEqual(ids(filtrarObjetos(OBJETOS, { categoria: 'llaves' })), [2]);
  assert.deepEqual(ids(filtrarObjetos(OBJETOS, { lugar: ' cafeteria ' })), [2]);
  assert.deepEqual(ids(filtrarObjetos(OBJETOS, { fecha: '2026-12-01' })), [1]);
  assert.deepEqual(
    ids(filtrarObjetos(OBJETOS, { categoria: 'ropa', lugar: 'biblio' })),
    []
  );
});

test('accepts a complete object', () => {
  assert.deepEqual(validarObjeto(DATOS, FOTO, HOY), {});
});

test('requires every field and the photo', () => {
  const errores = validarObjeto({}, null, HOY);

  assert.deepEqual(Object.keys(errores).sort(), [
    'categoria',
    'descripcion',
    'fecha_encontrado',
    'foto',
    'lugar_encontrado',
    'nombre',
  ]);
});

test('rejects long texts, unknown categories and future dates', () => {
  const errores = validarObjeto(
    {
      ...DATOS,
      nombre: 'a'.repeat(151),
      lugar_encontrado: 'a'.repeat(151),
      categoria: 'comida',
      fecha_encontrado: '2026-12-15',
    },
    FOTO,
    HOY
  );

  assert.deepEqual(Object.keys(errores).sort(), [
    'categoria',
    'fecha_encontrado',
    'lugar_encontrado',
    'nombre',
  ]);
});

test('accepts only JPG or PNG photos up to 5 MB', () => {
  assert.equal(validarFoto(FOTO), '');
  assert.equal(validarFoto({ uri: 'file:///a.PNG' }), '');
  assert.notEqual(validarFoto({ ...FOTO, mimeType: 'image/heic' }), '');
  assert.notEqual(validarFoto({ ...FOTO, fileSize: 5 * 1024 * 1024 + 1 }), '');
});

test('recognizes real dates in AAAA-MM-DD format', () => {
  assert.equal(esFechaValida('2026-02-28'), true);
  assert.equal(esFechaValida('2026-02-30'), false);
  assert.equal(esFechaValida('28-02-2026'), false);
  assert.equal(formatearFechaISO(new Date(2026, 0, 5)), '2026-01-05');
});
