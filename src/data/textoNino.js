const plural = (n, uno, varios) => (n === 1 ? uno : varios)

export const textosNino = {
  // ---------- Astri, la mascota ----------
  astri: {
    titulo: 'Astri dice:',
    mensaje: ({ total, aprobadas, pendientes, otraFoto }) => {
      if (otraFoto > 0) return 'Tienes un mensaje. Mira abajo.'
      if (total === 0) return '¡Hoy es día libre!'
      if (aprobadas === total) return '¡Lo lograste!'
      if (pendientes === 0) return '¡Listo! Ya lo van a ver.'
      if (pendientes === total) return `¡Hola! Hoy tienes ${total} ${plural(total, 'reto', 'retos')}.`
      return `¡Muy bien! ${pendientes === 1 ? 'Te falta 1.' : `Te faltan ${pendientes}.`}`
    },
  },

  // ---------- Pantalla principal ----------
  inicio: {
    estrellas: (n) => `${n} ${plural(n, 'estrella', 'estrellas')}`,
    misApps: 'Mis apps',
    atras: 'Atrás',
    adelante: 'Adelante',
    misRetos: 'Mis retos',
    cuenta: (hechas, total) => `${hechas} de ${total}`,
    sinRetos: 'Hoy no hay retos.',
    appsQueAbres: 'Apps que abres',
    valeEstrellas: (n) => `Vale ${n} ${plural(n, 'estrella', 'estrellas')}`,
    tomarFoto: 'Tomar foto',
    otraFoto: 'Otra foto',
    estados: { revision: 'Esperando', aprobada: '¡Hecho!' },
  },

  // ---------- Tarjeta de cada app ----------
  appTarjeta: {
    sinTiempo: 'Sin tiempo hoy',
    libre: '¡Libre!',
    lista: (tiempo) => `¡Lista! ${tiempo}`,
    avance: (hechas, total) => `${hechas} de ${total}`,
    etiqueta: (nombre, libre, hechas, total) =>
      `${nombre}: ${libre ? 'lista para usar' : `${hechas} de ${total} ${plural(total, 'reto', 'retos')}`}`,
  },

  // ---------- Pantalla de bloqueo ----------
  bloqueo: {
    etiqueta: (nombre) => `Bloqueo de ${nombre}`,
    tituloSinTiempo: 'Se acabó el tiempo',
    tituloDespierta: (nombre) => `¡${nombre} despertó!`,
    tituloDormida: (nombre) => `${nombre} está dormido`,
    textoSinTiempo: 'Mañana hay más.',
    textoRetos: 'Haz estos retos:',
    textoLibre: '¡Puedes usarla!',
    textoConTiempo: (tiempo) => `¡Tienes ${tiempo}!`,
    pistas: { pendiente: 'Falta', revision: 'Esperando', aprobada: '¡Listo!' },
    abrir: (nombre) => `Abrir ${nombre}`,
    verRetos: 'Ver retos',
    cerrar: 'Cerrar',
    demo: (nombre) => `Demo: aquí se abriría ${nombre}.`,
  },

  // ---------- Foto del reto ----------
  evidencia: {
    etiqueta: (nombre) => `Foto: ${nombre}`,
    abriendoCamara: 'Abriendo cámara…',
    sinCamara: 'Toca el botón para tomar la foto.',
    muestra: 'Muestra:',
    subirFoto: 'Subir una foto',
    tomarFoto: 'Tomar foto',
    cerrar: 'Cerrar',
    revisando: 'Revisando…',
    mamaPapa: 'Mamá o papá dicen si está bien.',
    otraVez: 'Otra vez',
    enviar: 'Enviar',
    // Lo que se le dice al niño según lo que opinó la IA
    etiquetas: {
      probable: '¡Se ve bien!',
      dudosa: 'No se ve claro',
      no_cumplida: 'No veo tu reto',
      sin_revision: 'Lo verán mamá o papá',
    },
    // Cuando la IA no pudo revisar, el motivo es técnico (es para el tutor): al niño no se le muestra
    motivo: (ia) => (ia.estatus === 'sin_revision' ? null : ia.motivo),
  },
}