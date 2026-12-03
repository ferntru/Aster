// Datos iniciales de la demo. Los usa el servidor para llenar la base de datos la primera vez
// (y al reiniciar). No importa nada de React para que Node lo pueda leer.

/*
  Todo lo que el tutor puede cambiar guarda "versiones" con la fecha desde la que aplica.
  Así un cambio hecho hoy solo afecta de mañana en adelante y los días pasados no se alteran.

  App:       { id, paquete, versiones: [{ desde, minutos, eliminada? }] }
             (nombre e ícono vienen de la lista de apps instaladas del dispositivo)
  Actividad: { id, versiones: [{ desde, nombre, icono, bloque, hora, evidenciaEsperada,
                                 repeticion, apps, estrellas, eliminada? }]}
  repeticion: { tipo: 'diaria' } | { tipo: 'semanal', dias: [0..6] (lunes = 0) } | { tipo: 'unica', fecha }
  desde: null = desde siempre
*/

export const appsIniciales = [
  { id: 1, paquete: 'com.roblox.client',        versiones: [{ desde: null, minutos: 30 }] },
  { id: 2, paquete: 'com.google.android.youtube', versiones: [{ desde: null, minutos: 20 }] },
  { id: 3, paquete: 'com.mojang.minecraftpe',   versiones: [{ desde: null, minutos: 30 }] },
  { id: 4, paquete: 'com.netflix.mediaclient',  versiones: [{ desde: null, minutos: 40 }] },
]

const v = (datos) => [{ desde: null, ...datos }]

export const actividadesIniciales = [
  {
    id: 1,
    versiones: v({
      nombre: 'Tender mi cama', icono: 'cama', bloque: 'hogar', hora: '16:00', estrellas: 2,
      repeticion: { tipo: 'diaria' }, apps: [2],
      evidenciaEsperada: 'Tu cama tendida y la almohada en su lugar.',
    }),
  },
  {
    id: 2,
    versiones: v({
      nombre: 'Hacer la tarea de matemáticas', icono: 'calculadora', bloque: 'escuela', hora: '16:30', estrellas: 3,
      repeticion: { tipo: 'semanal', dias: [0, 1, 2, 3, 4] }, apps: [1, 3],
      evidenciaEsperada: 'Tu cuaderno abierto con los ejercicios resueltos.',
    }),
  },
  {
    id: 3,
    versiones: v({
      nombre: 'Practicar fútbol 20 minutos', icono: 'futbol', bloque: 'deporte', hora: '17:30', estrellas: 3,
      repeticion: { tipo: 'diaria' }, apps: [1],
      evidenciaEsperada: 'Tú con el balón, practicando.',
    }),
  },
  {
    id: 4,
    versiones: v({
      nombre: 'Tocar un instrumento 15 minutos', icono: 'musica', bloque: 'creatividad', hora: '18:30', estrellas: 3,
      repeticion: { tipo: 'diaria' }, apps: [2, 4],
      evidenciaEsperada: 'Tus manos sobre tu instrumento.',
    }),
  },
  {
    id: 5,
    versiones: v({
      nombre: 'Cepillarme los dientes', icono: 'sonrisa', bloque: 'bienestar', hora: '20:00', estrellas: 1,
      repeticion: { tipo: 'diaria' }, apps: [2, 3],
      evidenciaEsperada: 'Tu cepillo con pasta frente al espejo.',
    }),
  },
  {
    id: 6,
    versiones: v({
      nombre: 'Pintar un dibujo', icono: 'pintura', bloque: 'creatividad', hora: '11:00', estrellas: 2,
      repeticion: { tipo: 'semanal', dias: [5, 6] }, apps: [4],
      evidenciaEsperada: 'Tu dibujo terminado sobre la mesa.',
    }),
  },
]
