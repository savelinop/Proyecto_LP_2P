// Responsable: Geovanny Diaz
// Lógica de objetos encontrados. Aplica las mismas reglas
// que el backend para facilitar la integración posterior.

// Categorías permitidas por el backend.
export const CATEGORIAS = [
  { valor: 'electronicos', nombre: 'Electrónicos', icono: 'hardware-chip-outline' },
  { valor: 'documentos', nombre: 'Documentos', icono: 'document-text-outline' },
  { valor: 'ropa', nombre: 'Ropa', icono: 'shirt-outline' },
  { valor: 'accesorios', nombre: 'Accesorios', icono: 'bag-handle-outline' },
  { valor: 'utiles', nombre: 'Útiles', icono: 'pencil-outline' },
  { valor: 'llaves', nombre: 'Llaves', icono: 'key-outline' },
  { valor: 'otros', nombre: 'Otros', icono: 'cube-outline' },
];

export function obtenerCategoria(valor) {
  return (
    CATEGORIAS.find(categoria => categoria.valor === valor) ||
    CATEGORIAS[CATEGORIAS.length - 1]
  );
}

// Datos ficticios para probar el frontend.
export const OBJETOS_PRUEBA = [
  {
    id_objeto: 1,
    nombre: 'Calculadora Casio',
    descripcion: 'Calculadora científica negra con tapa protectora.',
    categoria: 'utiles',
    lugar_encontrado: 'Biblioteca Central',
    fecha_encontrado: '2026-12-01',
    foto: null,
    estado: 'disponible',
  },
  {
    id_objeto: 2,
    nombre: 'Llaves con llavero rojo',
    descripcion: 'Tres llaves unidas por un llavero rojo.',
    categoria: 'llaves',
    lugar_encontrado: 'Cafetería FIEC',
    fecha_encontrado: '2026-12-08',
    foto: null,
    estado: 'disponible',
  },
  {
    id_objeto: 3,
    nombre: 'Cargador de laptop',
    descripcion: 'Cargador negro con cable de dos metros.',
    categoria: 'electronicos',
    lugar_encontrado: 'Laboratorio de computación FIEC',
    fecha_encontrado: '2026-12-10',
    foto: null,
    estado: 'disponible',
  },
  {
    id_objeto: 4,
    nombre: 'Chaqueta azul',
    descripcion: 'Chaqueta azul talla M sin nombre.',
    categoria: 'ropa',
    lugar_encontrado: 'Coliseo',
    fecha_encontrado: '2026-12-11',
    foto: null,
    estado: 'disponible',
  },
];

// Convierte una fecha al formato AAAA-MM-DD usado por MySQL.
export function formatearFechaISO(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

// Interpreta AAAA-MM-DD en la zona horaria del dispositivo.
export function leerFechaISO(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);

  return new Date(anio, mes - 1, dia);
}

export function esFechaValida(texto) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(texto) &&
    formatearFechaISO(leerFechaISO(texto)) === texto
  );
}

// Compara textos sin distinguir mayúsculas ni tildes, como MySQL.
function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// LECTURA: objetos disponibles, del más reciente al más antiguo.
export function filtrarObjetos(objetos, filtros = {}) {
  const { categoria, lugar, fecha } = filtros;

  return objetos
    .filter(
      objeto =>
        objeto.estado === 'disponible' &&
        (!categoria || objeto.categoria === categoria) &&
        (!lugar ||
          normalizar(objeto.lugar_encontrado).includes(normalizar(lugar))) &&
        (!fecha || objeto.fecha_encontrado === fecha)
    )
    .sort(
      (a, b) =>
        b.fecha_encontrado.localeCompare(a.fecha_encontrado) ||
        b.id_objeto - a.id_objeto
    );
}

// Devuelve el mensaje de error de la foto, o '' si es válida.
export function validarFoto(foto) {
  if (!foto) {
    return 'Adjunta una fotografía del objeto.';
  }

  // Algunos dispositivos no informan el tipo: se usa la extensión.
  const formatoValido = foto.mimeType
    ? ['image/jpeg', 'image/png'].includes(foto.mimeType)
    : /\.(jpe?g|png)$/i.test(foto.uri);

  if (!formatoValido) {
    return 'Selecciona una imagen JPG o PNG.';
  }

  if (foto.fileSize > 5 * 1024 * 1024) {
    return 'La imagen supera los 5 MB.';
  }

  return '';
}

// Devuelve un objeto con los errores de cada campo.
export function validarObjeto(datos, foto, hoy = formatearFechaISO(new Date())) {
  const errores = {};
  const texto = campo => (datos[campo] || '').trim();

  if (!texto('nombre')) {
    errores.nombre = 'Ingresa el nombre del objeto.';
  } else if (texto('nombre').length > 150) {
    errores.nombre = 'El nombre supera los 150 caracteres.';
  }

  if (!texto('descripcion')) {
    errores.descripcion = 'Describe el objeto.';
  }

  if (!CATEGORIAS.some(categoria => categoria.valor === datos.categoria)) {
    errores.categoria = 'Selecciona una categoría.';
  }

  if (!texto('lugar_encontrado')) {
    errores.lugar_encontrado = 'Ingresa el lugar donde se encontró.';
  } else if (texto('lugar_encontrado').length > 150) {
    errores.lugar_encontrado = 'El lugar supera los 150 caracteres.';
  }

  const fecha = texto('fecha_encontrado');

  if (!esFechaValida(fecha) || fecha > hoy) {
    errores.fecha_encontrado = 'Ingresa una fecha válida que no sea futura.';
  }

  const errorFoto = validarFoto(foto);

  if (errorFoto) {
    errores.foto = errorFoto;
  }

  return errores;
}
