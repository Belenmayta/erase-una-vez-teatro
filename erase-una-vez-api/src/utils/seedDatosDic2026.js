const bcrypt = require('bcryptjs');
const db = require('../db');

async function seedDatosDic2026() {
  try {
    // 1. Asegurar los 2 nuevos docentes: Michelle Díaz (Teatro y Canto) y Harol Torres (Baile)
    const { rows: rolDocRows } = await db.query(
      `SELECT id_rol FROM rol WHERE UPPER(nombre) = 'DOCENTE' LIMIT 1`
    );
    const idRolDocente = rolDocRows[0]?.id_rol;

    if (idRolDocente) {
      const hashDoc = await bcrypt.hash('Docente2026*', 10);
      const nuevosDocentes = [
        {
          nombres: 'Michelle',
          apellidos: 'Díaz',
          ci: '6412890 LP',
          correo: 'michelle.diaz@eraseunavez.bo',
          telefono: '71543210',
          especialidad: 'Teatro y Canto',
        },
        {
          nombres: 'Harol',
          apellidos: 'Torres',
          ci: '6823411 LP',
          correo: 'harol.torres@eraseunavez.bo',
          telefono: '72654321',
          especialidad: 'Baile',
        },
      ];

      for (const doc of nuevosDocentes) {
        const { rows: uEx } = await db.query(
          `SELECT id_usuario FROM usuario WHERE LOWER(correo) = LOWER($1) LIMIT 1`,
          [doc.correo]
        );
        let idU = uEx[0]?.id_usuario;
        if (!idU) {
          const { rows: uIns } = await db.query(
            `INSERT INTO usuario (id_rol, nombres, apellidos, ci, correo, telefono, contrasena_hash, estado)
             VALUES ($1, $2, $3, $4, $5, $6, $7, 'ACTIVO')
             RETURNING id_usuario`,
            [idRolDocente, doc.nombres, doc.apellidos, doc.ci, doc.correo, doc.telefono, hashDoc]
          );
          idU = uIns[0]?.id_usuario;
        }
        if (idU) {
          await db.query(
            `INSERT INTO docente (id_usuario, especialidad)
             VALUES ($1, $2)
             ON CONFLICT (id_usuario) DO UPDATE SET especialidad = EXCLUDED.especialidad`,
            [idU, doc.especialidad]
          );
        }
      }
    }

    // 2. Asegurar los 4 alumnos en el taller de Jóvenes y Mayores (algunos con mensualidades pendientes)
    const { rows: cursoJovRows } = await db.query(
      `SELECT id_curso, mensualidad FROM curso
        WHERE UPPER(publico) = 'JOVENES' OR LOWER(nombre) LIKE '%jóvenes%' OR LOWER(nombre) LIKE '%jovenes%'
        ORDER BY id_curso ASC LIMIT 1`
    );
    const cursoJovenes = cursoJovRows[0];

    if (cursoJovenes) {
      const montoCuota = Number(cursoJovenes.mensualidad) || 180;
      const nuevosAlumnos = [
        {
          nombres: 'Melany',
          apellidos: 'Vargas',
          ci: '9123456 LP',
          fecha_nacimiento: '2007-05-14', // 19 años (mayor de edad, sin tutor)
          telefono: '76512340',
          correo: 'melany.vargas@gmail.com',
          tutor_nombre: null,
          tutor_telefono: null,
          pagos: [
            { mes: 10, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-10-05' },
            { mes: 11, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-11-06' },
            { mes: 12, anio: 2026, estado: 'PENDIENTE', fecha_pago: null },
          ],
        },
        {
          nombres: 'Ian',
          apellidos: 'Mendoza',
          ci: '8456123 LP',
          fecha_nacimiento: '2001-08-22', // 25 años (mayor de edad, sin tutor)
          telefono: '77423451',
          correo: 'ian.mendoza@gmail.com',
          tutor_nombre: null,
          tutor_telefono: null,
          pagos: [
            { mes: 10, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-10-04' },
            { mes: 11, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-11-05' },
            { mes: 12, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-12-03' },
          ],
        },
        {
          nombres: 'Miguel',
          apellidos: 'Quispe',
          ci: '13245678 LP',
          fecha_nacimiento: '2011-03-10', // 15 años (menor de edad, con tutor)
          telefono: '70654321',
          correo: 'miguel.quispe@gmail.com',
          tutor_nombre: 'Carlos Quispe',
          tutor_telefono: '70654321',
          pagos: [
            { mes: 10, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-10-07' },
            { mes: 11, anio: 2026, estado: 'PENDIENTE', fecha_pago: null },
            { mes: 12, anio: 2026, estado: 'PENDIENTE', fecha_pago: null },
          ],
        },
        {
          nombres: 'Pablo',
          apellidos: 'Rojas',
          ci: '13876543 LP',
          fecha_nacimiento: '2011-09-18', // 15 años (menor de edad, con tutor)
          telefono: '71987654',
          correo: 'pablo.rojas@gmail.com',
          tutor_nombre: 'Elena Rojas',
          tutor_telefono: '71987654',
          pagos: [
            { mes: 10, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-10-06' },
            { mes: 11, anio: 2026, estado: 'PAGADA', fecha_pago: '2026-11-07' },
            { mes: 12, anio: 2026, estado: 'PENDIENTE', fecha_pago: null },
          ],
        },
      ];

      for (const al of nuevosAlumnos) {
        const { rows: eEx } = await db.query(
          `SELECT id_estudiante FROM estudiante WHERE LOWER(nombres) = LOWER($1) AND LOWER(apellidos) = LOWER($2) LIMIT 1`,
          [al.nombres, al.apellidos]
        );
        let idEst = eEx[0]?.id_estudiante;
        if (!idEst) {
          const { rows: eIns } = await db.query(
            `INSERT INTO estudiante (nombres, apellidos, ci, fecha_nacimiento, telefono, correo, tutor_nombre, tutor_telefono)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id_estudiante`,
            [al.nombres, al.apellidos, al.ci, al.fecha_nacimiento, al.telefono, al.correo, al.tutor_nombre, al.tutor_telefono]
          );
          idEst = eIns[0]?.id_estudiante;
        }
        if (idEst) {
          const { rows: iEx } = await db.query(
            `SELECT id_inscripcion FROM inscripcion WHERE id_estudiante = $1 AND id_curso = $2 LIMIT 1`,
            [idEst, cursoJovenes.id_curso]
          );
          let idInsc = iEx[0]?.id_inscripcion;
          if (!idInsc) {
            const { rows: iIns } = await db.query(
              `INSERT INTO inscripcion (id_estudiante, id_curso, fecha_inscripcion, estado)
               VALUES ($1, $2, '2026-10-01', 'ACTIVA')
               RETURNING id_inscripcion`,
              [idEst, cursoJovenes.id_curso]
            );
            idInsc = iIns[0]?.id_inscripcion;
          }
          if (idInsc) {
            for (const pg of al.pagos) {
              await db.query(
                `INSERT INTO pago_mensualidad (id_inscripcion, mes, anio, monto, estado, fecha_pago)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 ON CONFLICT (id_inscripcion, mes, anio) DO NOTHING`,
                [idInsc, pg.mes, pg.anio, montoCuota, pg.estado, pg.fecha_pago]
              );
            }
          }
        }
      }
    }

    // 3. Asegurar nueva obra navideña en cartelera: "Un Sueño de Navidad" (19 dic 2026, 18:00, Teatro 16 de Julio)
    const { rows: sala16Rows } = await db.query(
      `SELECT id_sala FROM sala WHERE LOWER(nombre) LIKE '%16 de julio%' ORDER BY id_sala ASC LIMIT 1`
    );
    const idSala16 = sala16Rows[0]?.id_sala || 94;

    const { rows: obraNavEx } = await db.query(
      `SELECT id_obra FROM obra WHERE LOWER(titulo) LIKE '%sueño de navidad%' OR LOWER(titulo) LIKE '%sueno de navidad%' LIMIT 1`
    );
    let idObraNav = obraNavEx[0]?.id_obra;
    if (!idObraNav) {
      const { rows: obraNavIns } = await db.query(
        `INSERT INTO obra (titulo, descripcion, duracion_min, publico_objetivo, afiche_url, estado, id_sala)
         VALUES ($1, $2, $3, $4, $5, 'ACTIVA', $6)
         RETURNING id_obra`,
        [
          'Un Sueño de Navidad',
          'El mejor show familiar de Navidad con Paw Patrol, La Sirenita, Encanto, La Bella y la Bestia, Coco y Aladdín. Con el auspicio de LAFAR y Demi Plie.',
          90,
          'Familiar',
          '/galeria/un-sueno-de-navidad.jpg',
          idSala16,
        ]
      );
      idObraNav = obraNavIns[0]?.id_obra;
    }
    if (idObraNav) {
      await db.query(
        `INSERT INTO presentacion (id_obra, id_sala, fecha, hora_inicio, precio, cupo_gratuito, estado)
         VALUES ($1, $2, '2026-12-19', '18:00', 40.00, 20, 'PROGRAMADA')
         ON CONFLICT (id_sala, fecha, hora_inicio) DO NOTHING`,
        [idObraNav, idSala16]
      );
    }

    console.log('[Seed Dic 2026] Docentes, 4 alumnos de Jóvenes y Mayores y obra "Un Sueño de Navidad" verificados.');
  } catch (err) {
    console.error('[Seed Dic 2026] Aviso:', err.message);
  }
}

module.exports = { seedDatosDic2026 };
