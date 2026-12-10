import { ImageIcon } from 'lucide-react'

// Muestra la foto enviada, o un recuadro si no hay foto
export default function FotoEvidencia({ foto, className = '' }) {
  if (foto) return <img className={`foto ${className}`} src={foto} alt="Foto de evidencia" />
  return (
    <div className={`foto foto--ejemplo ${className}`}>
      <ImageIcon size={40} strokeWidth={1.4} />
      <small>Sin foto</small>
    </div>
  )
}
