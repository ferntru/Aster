import { Link, Navigate } from 'react-router-dom'
import { Baby, ShieldCheck, RotateCcw, ExternalLink } from 'lucide-react'
import { useAster } from '../context/AsterContext'
import { esAppNativa } from '../utils/nativo'

// PANTALLA TEMPORAL: solo sirve para la demo, para abrir la vista del niño
// y la del tutor en dos pestañas del navegador. Se quitará cuando haya inicio de sesión.
export default function SeleccionRol() {
  const { reiniciar } = useAster()

  // La app de Android vive en el teléfono del niño: entra directo a su vista
  if (esAppNativa()) return <Navigate to="/nino" replace />

  const reiniciarDemo = () => {
    if (window.confirm('¿Borrar todo (actividades, apps, fotos y aprobaciones) y volver a los datos de ejemplo?')) reiniciar()
  }

  return (
    <main className="rol">
      <span className="rol__aviso">Pantalla temporal de la demo</span>
      <h1>¿Quién va a usar Aster?</h1>
      <p className="rol__texto">
        Abre cada vista en una pestaña distinta (clic con la rueda o Ctrl + clic). Los datos se guardan en el servidor y lo que haga una se ve en la otra.
      </p>

      <div className="rol__opciones">
        <Link to="/nino" className="rol__tarjeta rol__tarjeta--nino">
          <span className="rol__icono"><Baby size={52} strokeWidth={1.7} /></span>
          <strong>Soy niño</strong>
          <small>Mis apps y mis retos de hoy</small>
        </Link>
        <Link to="/tutor" className="rol__tarjeta">
          <span className="rol__icono"><ShieldCheck size={52} strokeWidth={1.7} /></span>
          <strong>Soy tutor</strong>
          <small>Calendario, aprobaciones y actividades</small>
        </Link>
      </div>

      <div className="rol__pie">
        <a className="boton boton--fantasma boton--chico" href="#/nino" target="_blank" rel="noreferrer">
          <ExternalLink size={18} /> Niño en pestaña nueva
        </a>
        <a className="boton boton--fantasma boton--chico" href="#/tutor" target="_blank" rel="noreferrer">
          <ExternalLink size={18} /> Tutor en pestaña nueva
        </a>
        <button className="boton boton--fantasma boton--chico" onClick={reiniciarDemo}>
          <RotateCcw size={18} /> Reiniciar datos de ejemplo
        </button>
      </div>
    </main>
  )
}
