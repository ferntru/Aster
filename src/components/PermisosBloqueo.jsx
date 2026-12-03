import { useCallback, useEffect, useState } from 'react'
import { ShieldCheck, Check, ChartColumn, Layers, Bell } from 'lucide-react'
import { abrirAjusteBloqueo, iniciarBloqueo, permisosBloqueo } from '../utils/nativo'

// Solo en la app de Android. Un adulto activa una vez los permisos que el bloqueo necesita;
// en cuanto están, el servicio de bloqueo arranca y esta tarjeta desaparece.
const PASOS = [
  { clave: 'usoApps', ajuste: 'uso', Icono: ChartColumn, titulo: 'Acceso a datos de uso', texto: 'Para saber qué app está abierta.' },
  { clave: 'superposicion', ajuste: 'superposicion', Icono: Layers, titulo: 'Mostrar sobre otras apps', texto: 'Para tapar la app bloqueada.' },
  { clave: 'notificaciones', ajuste: 'notificaciones', Icono: Bell, titulo: 'Notificaciones', texto: 'Aviso fijo mientras Aster cuida las apps (opcional).' },
]

export default function PermisosBloqueo() {
  const [permisos, setPermisos] = useState(null)

  const revisar = useCallback(async () => {
    try {
      const p = await permisosBloqueo()
      if (p.usoApps && p.superposicion && !p.activo) await iniciarBloqueo()
      setPermisos(p)
    } catch (error) {
      console.warn('No se pudieron revisar los permisos', error)
    }
  }, [])

  useEffect(() => {
    // Al volver de Ajustes la página vuelve a ser visible: revisar otra vez
    const alVolver = () => document.visibilityState === 'visible' && revisar()
    document.addEventListener('visibilitychange', alVolver)
    Promise.resolve().then(revisar)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [revisar])

  if (!permisos || (permisos.usoApps && permisos.superposicion)) return null

  return (
    <section className="tarjeta permisos" aria-labelledby="titulo-permisos">
      <h2 id="titulo-permisos"><ShieldCheck size={22} /> Un adulto debe activar el bloqueo</h2>
      <p>Toca cada botón y activa <strong>Aster</strong> en la pantalla que se abre. Luego regresa aquí.</p>
      <ul>
        {PASOS.map(({ clave, ajuste, Icono, titulo, texto }) => (
          <li key={clave} className={permisos[clave] ? 'listo' : ''}>
            <span className="permisos__icono"><Icono size={20} /></span>
            <span className="permisos__texto">
              <strong>{titulo}</strong>
              <small>{texto}</small>
            </span>
            {permisos[clave]
              ? <span className="estado estado--aprobada"><Check size={16} /> Listo</span>
              : <button className="boton boton--chico" onClick={() => abrirAjusteBloqueo(ajuste).then(revisar)}>Activar</button>}
          </li>
        ))}
      </ul>
    </section>
  )
}
