// Servidor de Aster: guarda los datos (SQLite) y hace la revisión con Gemini.
// Se inicia junto con la página con `npm run dev` (escucha en el puerto 3001).
import express from 'express'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { carpetaFotos, leerEstado, guardarApp, borrarApp, guardarActividad, borrarActividad, guardarRegistro, sembrar,
  guardarAppsDispositivo, iconoDispositivo, sumarUso, guardarRecompensas, guardarCambiosManana, registrarCanje } from './db.js'
import { reglasDelDia } from '../src/utils/reglas.js'
import { saldoEstrellas, minutosCanjeadosEn } from '../src/utils/recompensas.js'
import { hoyISO } from '../src/utils/fechas.js'
import { necesitaAyuda } from '../src/utils/ia.js'
import { pictogramaDe } from './pictogramas.js'
import { instalarAcceso } from './acceso.js'
import { geminiConfigurado, modeloGemini, validarConGemini, pasosConGemini } from './gemini.js'

const app = express()
app.use(express.json({ limit: '8mb' }))
instalarAcceso(app) // clave de acceso (solo si existe ASTER_CLAVE)
app.use('/fotos', express.static(carpetaFotos))

// ---------- Avisar a las pestañas abiertas cuando algo cambia (Server-Sent Events) ----------
const clientes = new Set()
app.get('/api/eventos', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
  res.flushHeaders()
  res.write('retry: 2000\n\n')
  clientes.add(res)
  req.on('close', () => clientes.delete(res))
})
const avisar = () => clientes.forEach((res) => res.write('data: cambio\n\n'))

// Ejecuta un cambio, avisa a todos y responde con el estado nuevo
const cambio = (accion) => (req, res) => {
  try {
    accion(req)
    avisar()
    res.json({ ok: true })
  } catch (error) {
    console.error(error)
    res.status(400).json({ error: error.message })
  }
}

// ---------- Datos ----------
app.get('/api/estado', (req, res) => res.json(leerEstado()))

app.put('/api/apps/:id', cambio((req) => guardarApp({ ...req.body, id: Number(req.params.id) })))
app.delete('/api/apps/:id', cambio((req) => borrarApp(Number(req.params.id))))

app.put('/api/actividades/:id', cambio((req) => guardarActividad({ ...req.body, id: Number(req.params.id) })))
app.delete('/api/actividades/:id', cambio((req) => borrarActividad(Number(req.params.id))))

app.put('/api/registros/:id/:fecha', cambio((req) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.fecha)) throw new Error('Fecha inválida')
  guardarRegistro(Number(req.params.id), req.params.fecha, req.body)
}))

// ---------- Recompensas ----------
// El tutor cambia el precio de las estrellas y el tope diario de minutos extra
app.put('/api/recompensas', cambio((req) => guardarRecompensas(req.body)))

// ---------- Ajustes ----------
// ¿Lo nuevo y los cambios aplican desde mañana o desde hoy?
app.put('/api/ajustes/cambios-manana', cambio((req) => guardarCambiosManana(Boolean(req.body?.activo))))

// El niño canjea estrellas por minutos extra en una app. TODO se valida aquí, no en la página,
// y usa la fecha del servidor. Los errores son códigos cortos que la página convierte en texto:
//   recompensas-apagadas | app-no-controlada | retos-pendientes | sin-limite | sin-saldo | tope-diario
app.post('/api/canjes', cambio((req) => {
  const estado = leerEstado()
  const config = estado.recompensas
  const fecha = hoyISO()
  if (!config.activa) throw new Error('recompensas-apagadas')

  const regla = reglasDelDia(estado, fecha).find((r) => r.paquete === req.body?.paquete)
  if (!regla) throw new Error('app-no-controlada')
  if (!regla.libre) throw new Error('retos-pendientes')   // el tiempo extra nunca sustituye a los retos
  if (regla.restantes === null) throw new Error('sin-limite') // hoy esa app no tiene límite, no hace falta
  if (saldoEstrellas(estado) < config.estrellas) throw new Error('sin-saldo')
  if (minutosCanjeadosEn(estado, fecha) + config.minutos > config.topeMinutos) throw new Error('tope-diario')

  registrarCanje({ fecha, paquete: regla.paquete, minutos: config.minutos, estrellas: config.estrellas })
}))

// ---------- Teléfono del niño (app de Android) ----------
app.post('/api/dispositivo/apps', cambio((req) => guardarAppsDispositivo(req.body?.apps)))
app.get('/api/dispositivo/icono/:paquete', (req, res) => {
  const icono = iconoDispositivo(req.params.paquete)
  if (!icono) return res.sendStatus(404)
  res.set({ 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' }).send(Buffer.from(icono))
})

// Lo que el teléfono debe hacer hoy con cada app (lo consulta el servicio de bloqueo cada pocos segundos).
// "restantes" ya incluye los minutos extra canjeados con estrellas.
app.get('/api/dispositivo/reglas', (req, res) => {
  const fecha = hoyISO()
  const apps = reglasDelDia(leerEstado(), fecha)
    .map(({ paquete, bloqueada, motivo, restantes, minutos }) => ({ paquete, bloqueada, motivo, restantes, minutos }))
  res.json({ fecha, apps })
})
app.post('/api/dispositivo/uso', cambio((req) => sumarUso(req.body?.fecha, req.body?.paquete, req.body?.segundos)))

app.post('/api/reiniciar', cambio(() => sembrar()))

// ---------- IA ----------
app.get('/api/ia', (req, res) => res.json({ gemini: geminiConfigurado(), modelo: modeloGemini() }))

// Paso a paso de un reto, sin foto. Se guarda en memoria para no pedirlo a Gemini cada vez.
const pasosGuardados = new Map() // "nombre|evidencia" -> pasos
app.post('/api/pasos', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').slice(0, 120)
  const evidenciaEsperada = String(req.body?.evidenciaEsperada ?? '').slice(0, 300)
  if (!nombre) return res.status(400).json({ error: 'Falta el reto' })
  const clave = `${nombre}|${evidenciaEsperada}`
  if (pasosGuardados.has(clave)) return res.json({ pasos: pasosGuardados.get(clave) })
  if (!geminiConfigurado()) return res.status(503).json({ error: 'sin-clave' })
  try {
    // Un reintento: a veces Gemini falla una vez (saturado) y a la segunda responde
    const crudos = await pasosConGemini({ nombre, evidenciaEsperada }).catch(() => pasosConGemini({ nombre, evidenciaEsperada }))
    const pasos = await Promise.all(crudos.map(async ({ texto, pictograma, emoji }) =>
      ({ texto, emoji, pictograma: await pictogramaDe(pictograma) })))
    if (pasos.length) pasosGuardados.set(clave, pasos)
    res.json({ pasos })
  } catch (error) {
    console.error('[gemini pasos]', error.name, error.message, error.detalle ?? '')
    res.status(502).json({ error: 'error' })
  }
})

app.post('/api/validar', async (req, res) => {
  const { foto, nombre, evidenciaEsperada } = req.body ?? {}
  if (!foto?.startsWith('data:image/')) return res.status(400).json({ error: 'Falta la foto' })
  if (!geminiConfigurado()) return res.status(503).json({ error: 'sin-clave' })
  try {
    const resultado = await validarConGemini({ foto, nombre, evidenciaEsperada })
    // Si la foto no alcanzó, los pasos van con su pictograma para que el niño los asocie
    resultado.pasos = necesitaAyuda(resultado)
      ? await Promise.all(resultado.pasos.map(async ({ texto, pictograma, emoji }) =>
        ({ texto, emoji, pictograma: await pictogramaDe(pictograma) })))
      : []
    res.json(resultado)
  } catch (error) {
    console.error('[gemini]', error.name, error.message, error.cause?.code ?? '', error.detalle ?? '')
    const e = error.estado
    const motivo =
      e === 429 ? 'limite'
      : e === 400 || e === 401 || e === 403 ? 'clave'
      : e === 404 ? 'modelo'
      : e >= 500 ? 'gemini-caido'
      : error.name === 'TimeoutError' ? 'tiempo'
      : 'error'
    res.status(502).json({ error: motivo })
  }
})

// ---------- Página ya compilada (cuando el servidor está en internet) ----------
// En la PC la página la sirve Vite (npm run dev). En un servidor en internet se corre
// `npm run build` y luego `npm start`: este mismo servidor entrega la página desde dist/.
const carpetaPagina = fileURLToPath(new URL('../dist/', import.meta.url))
if (existsSync(carpetaPagina)) app.use(express.static(carpetaPagina))

const puerto = Number(process.env.PORT) || 3001
app.listen(puerto, () => {
  console.log(`Servidor de Aster en http://localhost:${puerto}`)
  console.log(geminiConfigurado()
    ? `Gemini activo (modelo ${modeloGemini()})`
    : 'Gemini sin configurar: copia .env.example a .env y pon tu GEMINI_API_KEY. Mientras tanto las fotos van directo al tutor.')
})