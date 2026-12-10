// Clave de acceso para cuando Aster está en internet.
// Si la variable ASTER_CLAVE no existe (como en la PC), no se pide nada.
// Si existe, cada teléfono o navegador escribe la clave una vez y se le guarda una cookie.
import { createHash, timingSafeEqual } from 'node:crypto'

const COOKIE = 'aster_acceso'
const UN_ANIO = 60 * 60 * 24 * 365

const clave = () => (process.env.ASTER_CLAVE ?? '').trim()
const ficha = (texto) => createHash('sha256').update(`aster:${texto}`).digest()

export const pideClave = () => clave() !== ''

function leerCookie(req) {
  const encontrada = (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`))
  return encontrada ? decodeURIComponent(encontrada.slice(COOKIE.length + 1)) : ''
}

function tieneAcceso(req) {
  if (!pideClave()) return true
  const guardada = Buffer.from(leerCookie(req), 'hex')
  const esperada = ficha(clave())
  return guardada.length === esperada.length && timingSafeEqual(guardada, esperada)
}

export function instalarAcceso(app) {
  // Render (y otros) ponen un proxy con HTTPS delante: así req.secure sabe que la conexión es segura
  app.set('trust proxy', 1)

  app.get('/api/acceso', (req, res) => res.json({ pideClave: pideClave(), dentro: tieneAcceso(req) }))

  app.post('/api/entrar', async (req, res) => {
    const escrita = ficha(String(req.body?.clave ?? '').trim())
    if (!pideClave() || !timingSafeEqual(escrita, ficha(clave()))) {
      await new Promise((r) => setTimeout(r, 800)) // frena a quien intente adivinar
      return res.status(401).json({ error: 'clave-incorrecta' })
    }
    const segura = req.secure ? '; Secure' : ''
    res.set('Set-Cookie', `${COOKIE}=${escrita.toString('hex')}; Path=/; Max-Age=${UN_ANIO}; HttpOnly; SameSite=Lax${segura}`)
    res.json({ ok: true })
  })

  // Todo lo demás de /api y las fotos necesita la cookie
  app.use(['/api', '/fotos'], (req, res, next) => {
    if (tieneAcceso(req)) return next()
    res.status(401).json({ error: 'sin-acceso' })
  })
}
