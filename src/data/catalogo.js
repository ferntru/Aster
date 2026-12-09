import {
  Bed, BookOpen, Goal, Music, Smile, Gamepad2, Play, Pickaxe, Tv, Dumbbell, Palette, FlaskConical,
  Apple, Shirt, Dog, Utensils, UtensilsCrossed, Calculator, Backpack, Pencil, PenLine, NotebookPen,
  Globe, LampDesk, Blocks, Sprout, Trash, Footprints, Bike, PersonStanding, WavesLadder, Flower2,
  Scissors, Shapes, Bird, Gem, Puzzle, Search, Ruler, CloudSun, Leaf, Moon, Magnet, Droplets,
  GlassWater, Carrot, Sparkles, EggFried, Volleyball, Trophy, Activity, Paintbrush, MessageCircle,
  Camera, Swords, Rocket, Film, Clapperboard, Headphones, Car, Crown, Ghost, Castle, Popcorn,
  CircleCheck, CircleHelp, CircleX, ShieldQuestion,
} from 'lucide-react'
import { textosNino } from './textosNino.js'

// Los íconos se guardan por nombre para poder guardarlos en localStorage
export const iconos = {
  // actividades
  cama: Bed, libro: BookOpen, futbol: Goal, musica: Music, sonrisa: Smile, ejercicio: Dumbbell,
  pintura: Palette, ciencia: FlaskConical, fruta: Apple, ropa: Shirt, mascota: Dog, comida: Utensils,
  plato: UtensilsCrossed, calculadora: Calculator, mochila: Backpack, lapiz: Pencil, pluma: PenLine,
  cuaderno: NotebookPen, mundo: Globe, escritorio: LampDesk, bloques: Blocks, planta: Sprout,
  basura: Trash, pasos: Footprints, bici: Bike, estirar: PersonStanding, alberca: WavesLadder,
  flor: Flower2, tijeras: Scissors, figuras: Shapes, pajaro: Bird, gema: Gem, rompecabezas: Puzzle,
  lupa: Search, regla: Ruler, clima: CloudSun, hoja: Leaf, luna: Moon, iman: Magnet, gotas: Droplets,
  agua: GlassWater, zanahoria: Carrot, brillo: Sparkles, desayuno: EggFried, pelota: Volleyball,
  trofeo: Trophy, cuerda: Activity, pincel: Paintbrush,
  // apps
  juego: Gamepad2, video: Play, pico: Pickaxe, tele: Tv, chat: MessageCircle, camara: Camera,
  espadas: Swords, cohete: Rocket, pelicula: Film, clips: Clapperboard, audifonos: Headphones,
  carro: Car, corona: Crown, fantasma: Ghost, castillo: Castle, palomitas: Popcorn,
}

// Íconos que el tutor puede elegir para una actividad
export const iconosActividad = [
  'cama', 'libro', 'cuaderno', 'lapiz', 'pluma', 'calculadora', 'mochila', 'mundo', 'regla', 'escritorio',
  'ropa', 'comida', 'plato', 'mascota', 'planta', 'basura', 'bloques', 'pasos',
  'futbol', 'pelota', 'bici', 'cuerda', 'ejercicio', 'estirar', 'alberca', 'trofeo',
  'pintura', 'pincel', 'musica', 'tijeras', 'figuras', 'pajaro', 'rompecabezas', 'gema',
  'ciencia', 'lupa', 'iman', 'hoja', 'luna', 'clima', 'gotas', 'flor',
  'sonrisa', 'agua', 'fruta', 'zanahoria', 'desayuno', 'brillo',
]

export const bloques = {
  escuela:     { nombre: 'Escuela',     color: '#d98cb3' },
  hogar:       { nombre: 'Hogar',       color: '#f2a877' },
  deporte:     { nombre: 'Deporte',     color: '#8dbb9c' },
  creatividad: { nombre: 'Creatividad', color: '#a596cf' },
  ciencia:     { nombre: 'Ciencia',     color: '#e8806f' },
  bienestar:   { nombre: 'Bienestar',   color: '#f1ce6b' },
}

// Veredictos posibles de la IA
export const etiquetasIA = {
  probable:    { texto: 'Probable cumplida', Icono: CircleCheck },
  dudosa:      { texto: 'Dudosa',            Icono: CircleHelp },
  no_cumplida: { texto: 'No cumplida',       Icono: CircleX },
  sin_revision: { texto: 'Pendiente de revisar', Icono: ShieldQuestion },
}

// Lo mismo pero con palabras para el niño (los textos viven en textosNino.js)
const palabrasNino = textosNino.evidencia.etiquetas
export const etiquetasNino = {
  probable:     { texto: palabrasNino.probable,     Icono: CircleCheck },
  dudosa:       { texto: palabrasNino.dudosa,       Icono: CircleHelp },
  no_cumplida:  { texto: palabrasNino.no_cumplida,  Icono: CircleX },
  sin_revision: { texto: palabrasNino.sin_revision, Icono: ShieldQuestion },
}

export const textoEstado = {
  pendiente: 'Pendiente',
  revision: 'En revisión',
  aprobada: 'Aprobada',
}