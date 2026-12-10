// Base de datos local con SQLite (viene incluido en Node 22.5+, no hay que instalar nada).
// El archivo se guarda en server/datos/aster.db y las fotos en server/datos/fotos/.
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, rmSync, writeFileSync, existsSync, unlinkSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RECOMPENSAS_INICIALES } from '../src/utils/recompensas.js'

const carpeta = process.env.ASTER_DATOS || join(dirname(fileURLToPath(import.meta.url)), 'datos')
export const carpetaFotos = join(carpeta, 'fotos')
mkdirSync(carpetaFotos, { recursive: true })

const db = new DatabaseSync(join(carpeta, 'aster.db'))

db.exec(`
  CREATE TABLE IF NOT EXISTS apps (
    id         INTEGER PRIMARY KEY,
    paquete    TEXT NOT NULL,          -- identificador de la app en el dispositivo
    versiones  TEXT NOT NULL           -- JSON: [{ desde, minutos, eliminada? }]
  );
  CREATE TABLE IF NOT EXISTS actividades (
    id          INTEGER PRIMARY KEY,
    versiones   TEXT NOT NULL          -- JSON: [{ desde, nombre, icono, bloque, hora, ... }]
  );
  CREATE TABLE IF NOT EXISTS registros (
    actividad_id INTEGER NOT NULL,
    fecha        TEXT NOT NULL,        -- 'AAAA-MM-DD'
    estado       TEXT NOT NULL,        -- pendiente | revision | aprobada
    ia           TEXT,                 -- JSON: { estatus, confianza, motivo, fuente, aviso? }
    foto         TEXT,                 -- ruta de la foto guardada, p. ej. /fotos/3-2026-12-03.jpg
    enviada_en   TEXT,
    revisada_en  TEXT,
    estrellas    INTEGER NOT NULL DEFAULT 0,
    mensaje      TEXT,                 -- mensaje del tutor al pedir otra foto
    PRIMARY KEY (actividad_id, fecha)
  );
  CREATE TABLE IF NOT EXISTS dispositivo_apps (
    paquete  TEXT PRIMARY KEY,       -- apps que reportó el teléfono del niño (app de Android)
    nombre   TEXT NOT NULL,
    tipo     TEXT,
    icono    BLOB                    -- PNG chico del ícono
  );
  CREATE TABLE IF NOT EXISTS uso (
    fecha    TEXT NOT NULL,          -- 'AAAA-MM-DD'
    paquete  TEXT NOT NULL,
    segundos INTEGER NOT NULL DEFAULT 0, -- tiempo que el niño usó la app ese día
    PRIMARY KEY (fecha, paquete)
  );
  CREATE TABLE IF NOT EXISTS canjes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha     TEXT NOT NULL,         -- día en que se canjeó, 'AAAA-MM-DD'
    paquete   TEXT NOT NULL,         -- app que recibió el tiempo extra
    minutos   INTEGER NOT NULL,      -- minutos extra que se ganaron
    estrellas INTEGER NOT NULL,      -- estrellas que costó (queda guardado aunque el tutor cambie el precio)
    creado_en TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ajustes (
    clave TEXT PRIMARY KEY,
    valor TEXT
  );
`)

// Bases creadas con una versión anterior: agregar columnas nuevas
const columnas = db.prepare('PRAGMA table_info(registros)').all().map((c) => c.name)
if (!columnas.includes('mensaje')) db.exec('ALTER TABLE registros ADD COLUMN mensaje TEXT')

const json = (texto) => (texto ? JSON.parse(texto) : null)

// Deja Aster vacío para llenarlo desde cero: sin apps, actividades, fotos, aprobaciones ni canjes,
// y con los ajustes de premios de fábrica. La lista de apps instaladas del teléfono se conserva.
export function sembrar() {
  db.exec('DELETE FROM apps; DELETE FROM actividades; DELETE FROM registros; DELETE FROM uso; DELETE FROM canjes;')
  db.exec("DELETE FROM ajustes WHERE clave IN ('recompensas', 'cambiosManana')")
  rmSync(carpetaFotos, { recursive: true, force: true })
  mkdirSync(carpetaFotos, { recursive: true })
  db.prepare("INSERT OR REPLACE INTO ajustes (clave, valor) VALUES ('sembrado', ?)").run(new Date().toISOString())
}

// Primera vez: empezar vacío
if (!db.prepare("SELECT valor FROM ajustes WHERE clave = 'sembrado'").get()) sembrar()

export function leerEstado() {
  const apps = db.prepare('SELECT * FROM apps').all()
    .map((a) => ({ id: a.id, paquete: a.paquete, versiones: json(a.versiones) }))
  const actividades = db.prepare('SELECT * FROM actividades').all()
    .map((a) => ({ id: a.id, versiones: json(a.versiones) }))
  const registros = {}
  for (const r of db.prepare('SELECT * FROM registros').all()) {
    registros[`${r.actividad_id}|${r.fecha}`] = {
      estado: r.estado,
      ia: json(r.ia),
      foto: r.foto,
      enviadaEn: r.enviada_en,
      revisadaEn: r.revisada_en,
      estrellas: r.estrellas,
      mensaje: r.mensaje,
    }
  }
  const dispositivo = {
    actualizado: db.prepare("SELECT valor FROM ajustes WHERE clave = 'dispositivo'").get()?.valor ?? null,
    apps: db.prepare('SELECT paquete, nombre, tipo, icono IS NOT NULL AS conIcono FROM dispositivo_apps ORDER BY nombre COLLATE NOCASE').all()
      .map((a) => ({
        paquete: a.paquete,
        nombre: a.nombre,
        tipo: a.tipo || 'App',
        imagen: a.conIcono ? `/api/dispositivo/icono/${encodeURIComponent(a.paquete)}` : null,
      })),
  }
  const uso = {}
  for (const u of db.prepare('SELECT * FROM uso').all()) uso[`${u.fecha}|${u.paquete}`] = u.segundos
  const canjes = db.prepare('SELECT id, fecha, paquete, minutos, estrellas FROM canjes ORDER BY id').all()
    .map((c) => ({ ...c }))
  const recompensas = {
    ...RECOMPENSAS_INICIALES,
    ...json(db.prepare("SELECT valor FROM ajustes WHERE clave = 'recompensas'").get()?.valor),
  }
  // ¿Los cambios del tutor aplican desde mañana (como siempre) o desde hoy mismo?
  const cambiosManana = db.prepare("SELECT valor FROM ajustes WHERE clave = 'cambiosManana'").get()?.valor !== '0'
  return { apps, actividades, registros, dispositivo, uso, canjes, recompensas, cambiosManana }
}

// ---------- Recompensas ----------
const entero = (valor, minimo, maximo, nombre) => {
  const n = Number(valor)
  if (!Number.isInteger(n) || n < minimo || n > maximo) throw new Error(`${nombre}-invalido`)
  return n
}

// Ajustes que el tutor puede cambiar. Aplican desde ese momento; los canjes ya hechos no cambian.
export function guardarRecompensas(c) {
  const config = {
    activa: Boolean(c?.activa),
    estrellas: entero(c?.estrellas, 1, 50, 'estrellas'),
    minutos: entero(c?.minutos, 1, 60, 'minutos'),
    topeMinutos: entero(c?.topeMinutos, 0, 120, 'tope'),
  }
  db.prepare("INSERT OR REPLACE INTO ajustes (clave, valor) VALUES ('recompensas', ?)").run(JSON.stringify(config))
}

// Interruptor del tutor: true = lo nuevo y los cambios aplican desde mañana; false = desde hoy
export function guardarCambiosManana(valor) {
  db.prepare("INSERT OR REPLACE INTO ajustes (clave, valor) VALUES ('cambiosManana', ?)").run(valor ? '1' : '0')
}

// Guarda un canje ya validado por el servidor (ver /api/canjes)
export function registrarCanje({ fecha, paquete, minutos, estrellas }) {
  db.prepare('INSERT INTO canjes (fecha, paquete, minutos, estrellas, creado_en) VALUES (?, ?, ?, ?, ?)')
    .run(fecha, paquete, minutos, estrellas, new Date().toISOString())
}

// Lista de apps instaladas que manda la app de Android del niño (reemplaza la anterior)
export function guardarAppsDispositivo(lista) {
  if (!Array.isArray(lista)) throw new Error('Falta la lista de apps')
  const insertar = db.prepare('INSERT OR REPLACE INTO dispositivo_apps (paquete, nombre, tipo, icono) VALUES (?, ?, ?, ?)')
  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM dispositivo_apps')
    for (const a of lista.slice(0, 500)) {
      if (typeof a?.paquete !== 'string' || !/^[\w.]+$/.test(a.paquete)) continue
      const icono = typeof a.icono === 'string' && a.icono.length < 200_000 ? Buffer.from(a.icono, 'base64') : null
      insertar.run(a.paquete, String(a.nombre || a.paquete).slice(0, 60), a.tipo ? String(a.tipo).slice(0, 30) : null, icono)
    }
    db.prepare("INSERT OR REPLACE INTO ajustes (clave, valor) VALUES ('dispositivo', ?)").run(new Date().toISOString())
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

// Suma tiempo de uso de una app (lo manda el servicio de bloqueo del teléfono)
export function sumarUso(fecha, paquete, segundos) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^[\w.]+$/.test(paquete)) throw new Error('Datos de uso inválidos')
  const s = Math.max(0, Math.min(600, Math.round(Number(segundos) || 0)))
  db.prepare(`INSERT INTO uso (fecha, paquete, segundos) VALUES (?, ?, ?)
    ON CONFLICT (fecha, paquete) DO UPDATE SET segundos = segundos + excluded.segundos`).run(fecha, paquete, s)
}

export const iconoDispositivo = (paquete) =>
  db.prepare('SELECT icono FROM dispositivo_apps WHERE paquete = ?').get(paquete)?.icono ?? null

export function guardarApp(app) {
  db.prepare('INSERT OR REPLACE INTO apps (id, paquete, versiones) VALUES (?, ?, ?)')
    .run(app.id, app.paquete, JSON.stringify(app.versiones))
}
export const borrarApp = (id) => db.prepare('DELETE FROM apps WHERE id = ?').run(id)

export function guardarActividad(a) {
  db.prepare('INSERT OR REPLACE INTO actividades (id, versiones) VALUES (?, ?)')
    .run(a.id, JSON.stringify(a.versiones))
}
export const borrarActividad = (id) => db.prepare('DELETE FROM actividades WHERE id = ?').run(id)

// Guarda el registro de una actividad en un día. Si la foto llega como imagen (data URL)
// se escribe en disco y en la base solo se guarda su ruta.
export function guardarRegistro(actividadId, fecha, r) {
  const anterior = db.prepare('SELECT foto FROM registros WHERE actividad_id = ? AND fecha = ?').get(actividadId, fecha)
  let foto = r.foto ?? null
  if (foto?.startsWith('data:image/')) {
    const nombre = `${actividadId}-${fecha}-${Date.now()}.jpg`
    writeFileSync(join(carpetaFotos, nombre), Buffer.from(foto.split(',')[1], 'base64'))
    foto = `/fotos/${nombre}`
  }
  // Si la foto cambió o se quitó, borrar el archivo viejo
  if (anterior?.foto && anterior.foto !== foto) {
    const ruta = join(carpetaFotos, anterior.foto.replace('/fotos/', ''))
    if (existsSync(ruta)) unlinkSync(ruta)
  }
  db.prepare(`
    INSERT OR REPLACE INTO registros (actividad_id, fecha, estado, ia, foto, enviada_en, revisada_en, estrellas, mensaje)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    actividadId, fecha, r.estado, r.ia ? JSON.stringify(r.ia) : null, foto,
    r.enviadaEn ?? null, r.revisadaEn ?? null, r.estrellas ?? 0,
    r.mensaje ? String(r.mensaje).slice(0, 120) : null,
  )
}