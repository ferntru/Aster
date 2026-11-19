export default function Mascota() {
  return (
    <svg className="mascota" viewBox="0 0 120 120" aria-hidden="true">
      {/* antenas */}
      <path d="M44 30 Q38 14 30 9" stroke="var(--tinta)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="29" cy="9" r="6" fill="var(--estrella)" />
      <path d="M76 30 Q82 14 90 9" stroke="var(--tinta)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="91" cy="9" r="6" fill="var(--estrella)" />

      {/* sombra */}
      <ellipse cx="60" cy="112" rx="26" ry="4.5" fill="rgba(30, 42, 58, 0.12)" />

      {/* cuerpo */}
      <path
        d="M60 22 C92 22 104 52 100 78 C97 98 80 108 60 108 C40 108 23 98 20 78 C16 52 28 22 60 22 Z"
        fill="var(--salvia)"
      />
      <ellipse cx="42" cy="40" rx="9" ry="5" fill="#fff" opacity="0.35" transform="rotate(-30 42 40)" />

      {/* ojos */}
      <ellipse cx="44" cy="66" rx="11" ry="14" fill="#fff" />
      <circle cx="46" cy="68" r="6.5" fill="var(--tinta)" />
      <circle cx="48.5" cy="65" r="2" fill="#fff" />
      <ellipse cx="76" cy="66" rx="11" ry="14" fill="#fff" />
      <circle cx="74" cy="68" r="6.5" fill="var(--tinta)" />
      <circle cx="76.5" cy="65" r="2" fill="#fff" />

      {/* mejillas y sonrisa */}
      <circle cx="30" cy="86" r="5" fill="var(--coral)" opacity="0.5" />
      <circle cx="90" cy="86" r="5" fill="var(--coral)" opacity="0.5" />
      <path d="M52 88 Q60 96 68 88" stroke="var(--tinta)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  )
}