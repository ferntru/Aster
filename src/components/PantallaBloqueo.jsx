import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, LockOpen, X, ArrowRight, CircleDashed, Hourglass, CircleCheck } from 'lucide-react'

const iconosEstado = { pendiente: CircleDashed, revision: Hourglass, aprobada: CircleCheck }
const pistas = {
  pendiente: 'Hazlo y manda tu foto',
  revision: 'Esperando a mamá y papá',
  aprobada: '¡Listo!',
}

export default function PantallaBloqueo({ app, requeridas, libre, alCerrar }) {
  const navegar = useNavigate()
  const IconoApp = app.icono
  const hora = new Date().toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })

  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alCerrar])

  const irARetos = () => {
    alCerrar()
    navegar('/')
  }

  return (
    <div className="bloqueo" role="dialog" aria-modal="true" aria-label={`Pantalla de bloqueo de ${app.nombre}`}>
      <button className="boton-icono bloqueo__cerrar" onClick={alCerrar} aria-label="Cerrar">
        <X size={22} />
      </button>

      <div className="bloqueo__contenido">
        <p className="bloqueo__hora">{hora}</p>

        <div className={'bloqueo__candado' + (libre ? ' bloqueo__candado--libre' : '')}>
          <IconoApp size={46} strokeWidth={1.7} />
          <span className="bloqueo__sello">{libre ? <LockOpen size={20} /> : <Lock size={20} />}</span>
        </div>

        <h2>{libre ? `¡${app.nombre} está despierto!` : `${app.nombre} está dormido`}</h2>
        <p className="bloqueo__texto">
          {libre ? `Ganaste ${app.minutos} minutos. ¡Disfrútalos!` : 'Termina estos retos para despertarlo:'}
        </p>

        {!libre && (
          <ul className="bloqueo__lista">
            {requeridas.map((r) => {
              const IconoReto = r.icono
              const IconoEstado = iconosEstado[r.estado]
              return (
                <li key={r.id} className={`bloqueo__item bloqueo__item--${r.estado}`}>
                  <IconoReto size={24} />
                  <div>
                    <strong>{r.nombre}</strong>
                    <small>{pistas[r.estado]}</small>
                  </div>
                  <IconoEstado size={22} />
                </li>
              )
            })}
          </ul>
        )}

        <div className="bloqueo__acciones">
          {libre ? (
            <button className="boton boton--claro" onClick={alCerrar}>Abrir {app.nombre}</button>
          ) : (
            <button className="boton boton--claro" onClick={irARetos}>
              Ir a mis retos <ArrowRight size={20} />
            </button>
          )}
          <button className="boton boton--vidrio" onClick={alCerrar}>Ahora no</button>
        </div>

        {libre && <p className="bloqueo__nota">Demo: en la app real, aquí se abriría {app.nombre}.</p>}
      </div>
    </div>
  )
}