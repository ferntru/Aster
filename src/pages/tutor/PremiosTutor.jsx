import { useState } from 'react'
import { Trophy, Star, Flame, Clock, Save, Info, CircleCheck, History } from 'lucide-react'
import { useAster } from '../../context/AsterContext'
import { fechaLarga } from '../../utils/fechas'
import IconoApp from '../../components/IconoApp'
import '../../premios.css'

const OPCIONES_ESTRELLAS = [1, 2, 3, 5, 10]
const OPCIONES_MINUTOS = [5, 10, 15]
const OPCIONES_TOPE = [0, 10, 15, 20, 30, 45, 60]

// Vista del tutor: cuánto cuesta el tiempo extra, el tope diario y lo que el niño ha canjeado
export default function PremiosTutor() {
  const { estrellas, racha, insignias, recompensas, canjes, minutosExtraHoy, infoApp, guardarRecompensas } = useAster()
  const [f, setF] = useState(() => ({ ...recompensas }))
  const [aviso, setAviso] = useState(null)
  const [error, setError] = useState(null)

  const cambiado = ['activa', 'estrellas', 'minutos', 'topeMinutos'].some((k) => f[k] !== recompensas[k])
  const canjesAlDia = Math.floor(f.topeMinutos / f.minutos)
  const recientes = [...canjes].reverse().slice(0, 10)

  const poner = (campo, valor) => {
    setAviso(null)
    setError(null)
    setF((anterior) => ({ ...anterior, [campo]: valor }))
  }

  const guardar = async (evento) => {
    evento.preventDefault()
    setError(null)
    try {
      await guardarRecompensas(f)
      setAviso('Listo. Los cambios aplican desde ahora; lo que ya se canjeó no cambia.')
    } catch {
      setError('No se pudo guardar. Revisa que el servidor esté corriendo.')
    }
  }

  return (
    <div className="premios-tutor">
      <div className="premios-tutor__columna">
        {/* ---------- Ajustes ---------- */}
        <form className="tarjeta formulario" onSubmit={guardar}>
          <h2><Clock size={22} /> Tiempo extra con estrellas</h2>
          <p className="formulario__ayuda">El niño canjea estrellas por minutos extra en una app. Solo puede hacerlo cuando ya aprobaron los retos de esa app.</p>

          <fieldset className="campo">
            <legend>Tiempo extra</legend>
            <div className="segmentado segmentado--dos" role="radiogroup">
              {[{ valor: true, texto: 'Activado' }, { valor: false, texto: 'Apagado' }].map(({ valor, texto }) => (
                <button key={texto} type="button" role="radio" aria-checked={f.activa === valor}
                  className={'segmentado__opcion' + (f.activa === valor ? ' activo' : '')} onClick={() => poner('activa', valor)}>
                  {texto}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="campo">
            <legend>Estrellas que cuesta cada canje</legend>
            <div className="chips chips--elegir">
              {OPCIONES_ESTRELLAS.map((n) => (
                <button key={n} type="button" className={'chip chip--opcion' + (f.estrellas === n ? ' activo' : '')} onClick={() => poner('estrellas', n)}>
                  {n} {n === 1 ? 'estrella' : 'estrellas'}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="campo">
            <legend>Minutos que da cada canje</legend>
            <div className="chips chips--elegir">
              {OPCIONES_MINUTOS.map((n) => (
                <button key={n} type="button" className={'chip chip--opcion' + (f.minutos === n ? ' activo' : '')} onClick={() => poner('minutos', n)}>
                  {n} min
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="campo">
            <legend>Máximo de minutos extra por día (todas las apps juntas)</legend>
            <div className="chips chips--elegir">
              {OPCIONES_TOPE.map((n) => (
                <button key={n} type="button" className={'chip chip--opcion' + (f.topeMinutos === n ? ' activo' : '')} onClick={() => poner('topeMinutos', n)}>
                  {n === 0 ? 'Ninguno' : `${n} min`}
                </button>
              ))}
            </div>
          </fieldset>

          <p className="pista">
            <Info size={20} />
            <span>
              {f.estrellas} {f.estrellas === 1 ? 'estrella' : 'estrellas'} = {f.minutos} min extra. Hasta {f.topeMinutos} min extra al día
              ({canjesAlDia} {canjesAlDia === 1 ? 'canje' : 'canjes'}). Si el niño ya tiene un límite diario de pantalla, ajusta el tope
              para que el tiempo de sus apps más el extra no lo pase.
            </span>
          </p>
          {f.activa && f.topeMinutos < f.minutos && (
            <small className="error">El tope es menor que un canje: el niño no podrá canjear nada.</small>
          )}

          {aviso && <p className="exito" role="status"><CircleCheck size={20} /> {aviso}</p>}
          {error && <small className="error">{error}</small>}
          <button type="submit" className="boton" disabled={!cambiado}>
            <Save size={20} /> Guardar cambios
          </button>
        </form>
      </div>

      <div className="premios-tutor__columna">
        {/* ---------- Resumen ---------- */}
        <section className="tarjeta">
          <h2><Trophy size={22} /> Cómo va el niño</h2>
          <div className="cifras">
            <div className="cifra"><strong>{estrellas}</strong><small><Star size={14} /> estrellas</small></div>
            <div className="cifra"><strong>{racha.actual}</strong><small><Flame size={14} /> {racha.actual === 1 ? "día" : "días"} de racha</small></div>
            <div className="cifra"><strong>{insignias.filter((i) => i.ganada).length}/{insignias.length}</strong><small>insignias</small></div>
          </div>
          <p className="premios-ayuda">
            Mejor racha: {racha.mejor}. Tiempo extra hoy: {minutosExtraHoy} de {recompensas.topeMinutos} min.
          </p>
        </section>

        {/* ---------- Historial ---------- */}
        <section className="tarjeta">
          <h2><History size={22} /> Últimos canjes</h2>
          {recientes.length === 0 && <p className="vacio-chico">Todavía no hay canjes.</p>}
          <ul className="historial">
            {recientes.map((c) => {
              const app = infoApp(c.paquete)
              return (
                <li key={c.id}>
                  <span className="app-icono"><IconoApp app={app} size={app.imagen ? 34 : 22} /></span>
                  <span className="historial__texto">
                    <strong>{app.nombre}</strong>
                    <small>{fechaLarga(c.fecha)}</small>
                  </span>
                  <span className="historial__valor">+{c.minutos} min · {c.estrellas} <Star size={14} /></span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}