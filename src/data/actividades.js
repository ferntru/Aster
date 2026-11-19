export const bloques = {
  escuela:    { nombre: 'Escuela',     color: '#3a9bff' },
  hogar:      { nombre: 'Hogar',       color: '#ff8a3d' },
  deporte:    { nombre: 'Deporte',     color: '#2ec27e' },
  creatividad:{ nombre: 'Creatividad', color: '#7c5cff' },
  ciencia:    { nombre: 'Ciencia',     color: '#ef5b5b' },
  bienestar:  { nombre: 'Bienestar',   color: '#ffb703' },
}

// estado: 'pendiente' | 'revision' | 'aprobada'
export const actividadesHoy = [
  { id: 1, icono: '🛏️', nombre: 'Tender mi cama',            hora: '4:00 pm', bloque: 'hogar',       estado: 'aprobada'  },
  { id: 2, icono: '📚', nombre: 'Hacer 10 sumas de la tarea', hora: '4:30 pm', bloque: 'escuela',     estado: 'aprobada'  },
  { id: 3, icono: '⚽', nombre: 'Practicar fútbol 20 minutos', hora: '5:30 pm', bloque: 'deporte',     estado: 'revision'  },
  { id: 4, icono: '🎹', nombre: 'Tocar piano 15 minutos',     hora: '6:30 pm', bloque: 'creatividad', estado: 'pendiente' },
  { id: 5, icono: '🪥', nombre: 'Cepillarme los dientes',     hora: '8:00 pm', bloque: 'bienestar',   estado: 'pendiente' },
]

export const appsBloqueadas = [
  { id: 1, icono: '🎮', nombre: 'Roblox' },
  { id: 2, icono: '▶️', nombre: 'YouTube' },
]

export const textoEstado = {
  pendiente: 'Pendiente',
  revision: 'En revisión',
  aprobada: '¡Aprobada!',
}