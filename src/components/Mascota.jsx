export default function Mascota() {
  return (
    <svg className="mascota" viewBox="0 0 120 120" aria-hidden="true">
      {/* colita enroscada */}
      <path
        d="M26 98 C8 102 2 84 11 76"
        stroke="var(--salvia)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="11" cy="75" r="4" fill="var(--estrella)" />

      {/* antenas */}
      <path d="M46 28 Q40 13 32 8" stroke="var(--tinta)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="31" cy="8" r="6" fill="var(--estrella)" />
      <path d="M74 28 Q80 13 88 8" stroke="var(--tinta)" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="89" cy="8" r="6" fill="var(--estrella)" />

      {/* sombra */}
      <ellipse cx="60" cy="113" rx="26" ry="4.5" fill="rgba(42, 34, 51, 0.12)" />

      {/* orejas */}
      <circle cx="14" cy="68" r="14" fill="var(--salvia)" />
      <circle cx="15" cy="68" r="7" fill="#f6dcc0" />
      <circle cx="106" cy="68" r="14" fill="var(--salvia)" />
      <circle cx="105" cy="68" r="7" fill="#f6dcc0" />

      {/* cabeza */}
      <path
        d="M60 22 C92 22 104 52 100 78 C97 98 80 108 60 108 C40 108 23 98 20 78 C16 52 28 22 60 22 Z"
        fill="var(--salvia)"
      />

      {/* gorrito */}
      <path
        d="M21 58 C20 38 38 24 60 24 C82 24 100 38 99 58 C88 49 76 45 60 45 C44 45 32 49 21 58 Z"
        fill="#6fa585"
      />
      <ellipse cx="44" cy="35" rx="9" ry="4.5" fill="#fff" opacity="0.3" transform="rotate(-25 44 35)" />

      {/* carita crema */}
      <path
        d="M60 50 C74 41 93 49 93 69 C93 89 78 102 60 102 C42 102 27 89 27 69 C27 49 46 41 60 50 Z"
        fill="#fbf1e1"
      />

      {/* ojos */}
      <ellipse cx="46" cy="67" rx="8.5" ry="10.5" fill="var(--tinta)" />
      <circle cx="48.5" cy="63.5" r="3" fill="#fff" />
      <circle cx="44" cy="71" r="1.4" fill="#fff" />
      <ellipse cx="74" cy="67" rx="8.5" ry="10.5" fill="var(--tinta)" />
      <circle cx="76.5" cy="63.5" r="3" fill="#fff" />
      <circle cx="72" cy="71" r="1.4" fill="#fff" />

      {/* hocico, naricitas y sonrisa */}
      <ellipse cx="60" cy="87" rx="12" ry="8" fill="#f6dcc0" />
      <circle cx="56" cy="85" r="1.6" fill="var(--tinta)" />
      <circle cx="64" cy="85" r="1.6" fill="var(--tinta)" />
      <path d="M53 90 Q60 96 67 90" stroke="var(--tinta)" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* mejillas */}
      <circle cx="37" cy="82" r="4.5" fill="var(--coral)" opacity="0.45" />
      <circle cx="83" cy="82" r="4.5" fill="var(--coral)" opacity="0.45" />
    </svg>
  )
}