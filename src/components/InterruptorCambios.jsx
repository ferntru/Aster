import { useState } from 'react'
import { useAster } from '../context/AsterContext'

/*
  Interruptor discreto del tutor: ¿las actividades, apps y cambios nuevos esperan hasta mañana?
  - Encendido (como siempre): lo de hoy no cambia para el niño.
  - Apagado: todo aplica hoy mismo, en cuanto se guarda.
*/
export default function InterruptorCambios() {
  const { cambiosManana, guardarCambiosManana } = useAster()
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(false)

  const cambiar = () => {
    if (guardando) return
    setGuardando(true)
    setError(false)
    guardarCambiosManana(!cambiosManana)
      .catch(() => setError(true))
      .finally(() => setGuardando(false))
  }

  return (
    <div className="interruptor-cambios">
      <button type="button" role="switch" aria-checked={cambiosManana} disabled={guardando}
        className="interruptor-cambios__switch" onClick={cambiar} aria-labelledby="texto-interruptor-cambios">
        <span className="interruptor-cambios__perilla" />
      </button>
      <span id="texto-interruptor-cambios">
        Aplicar cambios hasta el día siguiente
        <small>{cambiosManana ? ' · hoy no cambia nada' : ' · apagado: aplican hoy mismo'}</small>
      </span>
      {error && <small className="error">No se pudo guardar.</small>}
    </div>
  )
}
