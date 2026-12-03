import { createElement } from 'react'
import { iconos } from '../data/catalogo'

// Ícono de una app: el real del teléfono si la app de Android lo mandó, si no uno de ejemplo
export default function IconoApp({ app, size = 24, strokeWidth }) {
  if (app.imagen) {
    return <img className="icono-real" src={app.imagen} width={size} height={size} alt="" draggable="false" />
  }
  return createElement(iconos[app.icono] ?? iconos.juego, { size, strokeWidth, 'aria-hidden': true })
}
