const STORAGE_KEY = 'euv_correos_estudiantes_v1';

const normalizarNombre = (nombres = '', apellidos = '') =>
  `${String(nombres || '').trim()} ${String(apellidos || '').trim()}`
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const leerMapaCorreos = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { porId: {}, porNombre: {} };
  } catch {
    return { porId: {}, porNombre: {} };
  }
};

export const guardarCorreoEstudianteLocal = (idEstudiante, nombres, apellidos, correo) => {
  const limpio = String(correo || '').trim().toLowerCase();
  if (!limpio || !limpio.includes('@')) return;
  try {
    const mapa = leerMapaCorreos();
    if (idEstudiante) mapa.porId[String(idEstudiante)] = limpio;
    const claveNombre = normalizarNombre(nombres, apellidos);
    if (claveNombre) mapa.porNombre[claveNombre] = limpio;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapa));
  } catch {
    // ignorar si localStorage no está disponible
  }
};

export const obtenerCorreoEstudianteLocal = (idEstudiante, nombres, apellidos) => {
  const mapa = leerMapaCorreos();
  if (idEstudiante && mapa.porId[String(idEstudiante)]) {
    return mapa.porId[String(idEstudiante)];
  }
  const claveNombre = normalizarNombre(nombres, apellidos);
  if (claveNombre && mapa.porNombre[claveNombre]) {
    return mapa.porNombre[claveNombre];
  }
  return '';
};

export const resolverCorreoMensualidad = (m) => {
  if (!m) return '';
  const local = obtenerCorreoEstudianteLocal(
    m.id_estudiante,
    m.estudiante_nombres,
    m.estudiante_apellidos
  );
  if (m.estudiante_correo && String(m.estudiante_correo).includes('@')) {
    return String(m.estudiante_correo).trim();
  }
  if (local) return local;
  if (m.tutor_correo && String(m.tutor_correo).includes('@')) {
    return String(m.tutor_correo).trim();
  }
  return '';
};

export const validarDominioCorreoLocal = (correo) => {
  const limpio = String(correo || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(limpio)) {
    return { valido: false, dominio: '', mensaje: 'Formato de correo inválido (ej. nombre@gmail.com).' };
  }
  const dominio = limpio.split('@')[1] || '';
  const dominiosConocidos = [
    'gmail.com',
    'hotmail.com',
    'outlook.com',
    'yahoo.com',
    'yahoo.es',
    'live.com',
    'icloud.com',
    'proton.me',
    'protonmail.com',
    'eraseunavez.bo',
    'udabol.edu.bo',
    'teatro.com',
  ];
  const esValido =
    dominiosConocidos.includes(dominio) ||
    /\.(com|org|net|edu|gob|bo|es|co|pe|ar|cl|mx|us|io|dev)$/i.test(dominio);
  return {
    valido: esValido,
    dominio,
    mensaje: esValido
      ? `Correo verificado (@${dominio})`
      : 'El dominio del correo no es válido.',
  };
};

const NOMBRES_MESES = [
  '',
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const construirEnlacesCorreo = ({ correoDestino = '', asunto = '', cuerpo = '', telefono = '' }) => {
  const dest = String(correoDestino || '').trim();
  const gmail_url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(dest)}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  const mailto_url = `mailto:${encodeURIComponent(dest)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  const telLimpio = String(telefono || '').replace(/[^\d]/g, '');
  const telWhatsApp = telLimpio.length === 8 ? `591${telLimpio}` : telLimpio;
  const whatsapp_url = telWhatsApp
    ? `https://wa.me/${telWhatsApp}?text=${encodeURIComponent(`${asunto}\n\n${cuerpo}`)}`
    : `https://wa.me/?text=${encodeURIComponent(`${asunto}\n\n${cuerpo}`)}`;
  return { gmail_url, mailto_url, whatsapp_url };
};

export const construirRecordatorioCliente = (m) => {
  const nombreEst = `${m.estudiante_nombres || ''} ${m.estudiante_apellidos || ''}`.trim() || 'Estudiante';
  const mesNombre = NOMBRES_MESES[Number(m.mes)] || `Mes ${m.mes}`;
  const periodo = `${mesNombre} ${m.anio}`;
  const monto = Number(m.monto || 180).toFixed(2);
  const correoDestino = resolverCorreoMensualidad(m);
  const telefono = m.tutor_telefono || m.estudiante_telefono || '';

  const asunto = `Recordatorio de Mensualidad (${periodo}) — Compañía de Teatro "Érase una Vez"`;
  const cuerpo = `Estimado/a ${m.tutor_nombre || nombreEst},

Reciba un cordial saludo de la Compañía de Teatro "Érase una Vez" (Sede Sopocachi — Edif. Agustín Aspiazu, La Paz).

Le recordamos amablemente que se encuentra pendiente el pago de la mensualidad correspondiente al período de ${periodo}:

• Estudiante: ${nombreEst}
• Taller / Curso: ${m.curso_nombre || 'Talleres Artísticos'}
• Período: ${periodo}
• Monto pendiente: Bs. ${monto}

Puede regularizar su pago en recepción de nuestra sede (Av. 20 de Octubre esq. Agustín Aspiazu) o mediante transferencia QR. Si ya realizó el pago, por favor omita este mensaje o envíenos su comprobante.

Atentamente,
Administración — Compañía de Teatro "Érase una Vez"`;

  const enlaces = construirEnlacesCorreo({ correoDestino, asunto, cuerpo, telefono });

  return {
    id_mensualidad: m.id_mensualidad,
    correo_destino: correoDestino,
    telefono_destino: telefono,
    asunto,
    cuerpo,
    ...enlaces,
  };
};
