import { ImageIcon } from 'lucide-react'

// Muestra la foto enviada, o un recuadro si es una foto de ejemplo de la demo
export default function FotoEvidencia({ foto, className = '' }) {
  if (foto) return <img className={`foto ${className}`} src={foto} alt="Foto de evidencia" />
  return (
    <div className={`foto foto--ejemplo ${className}`}>
      <ImageIcon size={40} strokeWidth={1.4} />
      <small>Foto de ejemplo</small>
    </div>
  )
}
