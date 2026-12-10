// Símbolo de sueño "Zzz": la app está dormida (bloqueada). Mismo estilo de trazo que lucide.
export default function IconoSueno({ size = 24, strokeWidth = 2.4, className, ...resto }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} {...resto}>
      <path d="M2 13h8l-8 8h8" />
      <path d="M12.5 6h5l-5 5h5" />
      <path d="M19 1.5h3l-3 3h3" />
    </svg>
  )
}
