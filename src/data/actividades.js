import { Bed, BookOpen, Goal, Music, Smile, Gamepad2, Play } from 'lucide-react'

export const bloques = {
  escuela:     { nombre: 'Escuela',     color: '#d98cb3' },
  hogar:       { nombre: 'Hogar',       color: '#f2a877' },
  deporte:     { nombre: 'Deporte',     color: '#8dbb9c' },
  creatividad: { nombre: 'Creatividad', color: '#a596cf' },
  ciencia:     { nombre: 'Ciencia',     color: '#e8806f' },
  bienestar:   { nombre: 'Bienestar',   color: '#f1ce6b' },
}

// estado: 'pendiente' | 'revision' | 'aprobada'
// ia (resultado ya recibido) y iaSimulada (lo que responderá la IA de mentira al tomar la foto)
export const actividadesIniciales = [
  {
    id: 1, icono: Bed, nombre: 'Tender mi cama', hora: '4:00 pm', bloque: 'hogar',
    estado: 'aprobada',
    evidenciaEsperada: 'Tu cama tendida y la almohada en su lugar.',
    ia: { estatus: 'probable', confianza: 96, motivo: 'Se ve la cama tendida y ordenada.' },
  },
  {
    id: 2, icono: BookOpen, nombre: 'Hacer 10 sumas de la tarea', hora: '4:30 pm', bloque: 'escuela',
    estado: 'aprobada',
    evidenciaEsperada: 'Tu cuaderno abierto con las 10 sumas resueltas.',
    ia: { estatus: 'probable', confianza: 91, motivo: 'Se ven 10 operaciones resueltas en el cuaderno.' },
  },
  {
    id: 3, icono: Goal, nombre: 'Practicar fútbol 20 minutos', hora: '5:30 pm', bloque: 'deporte',
    estado: 'revision',
    evidenciaEsperada: 'Tú con el balón, practicando.',
    ia: { estatus: 'probable', confianza: 90, motivo: 'Se ve a David con el balón en el patio.' },
  },
  {
    id: 4, icono: Music, nombre: 'Tocar piano 15 minutos', hora: '6:30 pm', bloque: 'creatividad',
    estado: 'pendiente', ia: null,
    evidenciaEsperada: 'Tus manos sobre las teclas del piano.',
    iaSimulada: { estatus: 'probable', confianza: 94, motivo: 'Se ven el piano y las manos sobre las teclas.' },
  },
  {
    id: 5, icono: Smile, nombre: 'Cepillarme los dientes', hora: '8:00 pm', bloque: 'bienestar',
    estado: 'pendiente', ia: null,
    evidenciaEsperada: 'Tu cepillo y tu sonrisa frente al espejo.',
    iaSimulada: { estatus: 'dudosa', confianza: 61, motivo: 'No se alcanza a ver bien el cepillo en la foto.' },
  },
]

// requiere: actividades que David debe cumplir para abrir la app
// minutos: tiempo que gana al cumplirlas
export const appsBloqueadas = [
  { id: 1, icono: Gamepad2, nombre: 'Roblox',  requiere: [2, 3], minutos: 30 },
  { id: 2, icono: Play,     nombre: 'YouTube', requiere: [4, 5], minutos: 20 },
]

export const textoEstado = {
  pendiente: 'Pendiente',
  revision: 'En revisión',
  aprobada: 'Aprobada',
}