// Todos los textos que ve el niño, en un solo lugar.
//
// Reglas para escribirlos:
//  - Frases cortas: de 3 a 7 palabras.
//  - Palabras de todos los días, hablándole de "tú".
//  - Una sola idea por frase y, si se puede, decir qué hacer.
//  - Cada texto es una cadena simple a propósito: así el modo de lectura en voz alta
//    (mantener presionado) los puede leer tal cual.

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
    despiertas: (n) => (n === 1 ? 'Ayuda para que se despierte:' : 'Ayuda para que se despierten:'),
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
    // Para el primer reto que falta (se elige una al azar)
    animo: [
      '¡Vamos a hacer esto! ¡Ánimo!',
      '¡Tú puedes con este!',
      '¡Empecemos por aquí!',
      '¡Este va primero! ¡Vamos!',
      '¡Manos a la obra!',
      '¡Hagámoslo juntos!',
    ],
    tocaReto: 'Toca un reto para ver cómo se hace.',
    abrir: (nombre) => `Abrir ${nombre}`,
    verRetos: 'Ver retos',
    ganarTiempo: 'Ganar más tiempo',
    cerrar: 'Cerrar',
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
    // Ayuda paso a paso cuando la foto no alcanzó
    hazloAsi: 'Hazlo así:',
    recuerda: 'Recuerda:',
    escuchar: 'Escuchar',
    paso: (n) => `Paso ${n}`,
    pasoDe: (n, total) => `${n} de ${total}`,
    siguiente: 'Siguiente',
    atras: 'Atrás',
    tomarOtra: 'Tomar otra foto',
    creditoPictogramas: 'Dibujos: Sergio Palao, ARASAAC (CC BY-NC-SA).',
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

  // ---------- Premios: estrellas, racha, insignias y tiempo extra ----------
  premios: {
    titulo: 'Mis premios',
    boton: 'Ver premios',
    cerrar: 'Cerrar',
    resumen: {
      racha: (n) => (n === 0 ? 'Empieza tu racha' : `Racha: ${n} ${plural(n, 'día', 'días')}`),
      insignias: (ganadas, total) => `${ganadas} de ${total} insignias`,
    },
    estrellas: {
      tienes: (n) => `Tienes ${n} ${plural(n, 'estrella', 'estrellas')}`,
    },
    marcador: { estrellas: 'Estrellas', racha: 'Días seguidos' },
    racha: {
      titulo: 'Mi racha',
      dias: (n) => (n === 0 ? 'Empieza hoy' : `${n} ${plural(n, 'día seguido', 'días seguidos')}`),
      meta: (actual, meta) => `${actual} de ${meta}`,
      mejor: (n) => `Mi mejor racha: ${n}`,
      descanso: 'Un día de descanso por semana no rompe tu racha.',
    },
    tiempo: {
      titulo: 'Tiempo extra',
      precio: (estrellas, minutos) => `${estrellas} ${plural(estrellas, 'estrella', 'estrellas')} = ${minutos} min`,
      quedaHoy: (minutos) => (minutos > 0 ? `Hoy puedes ganar ${minutos} min más.` : 'Hoy ya llegaste al tope.'),
      quedan: (tiempo) => `Te quedan ${tiempo}`,
      sinTiempo: 'Sin tiempo hoy',
      boton: (minutos) => `+${minutos} min`,
      razones: {
        retos: 'Primero haz tus retos.',
        sinLimite: 'Hoy no tiene límite.',
        faltan: (n) => `Te ${plural(n, 'falta', 'faltan')} ${n} ${plural(n, 'estrella', 'estrellas')}.`,
        tope: 'Hoy ya llegaste al tope.',
      },
      listo: (minutos, app) => `¡Listo! +${minutos} min en ${app}.`,
      elige: 'Toca una app:',
      apagado: 'El tiempo extra está apagado.',
      // Códigos que manda el servidor cuando no deja canjear
      errores: {
        'recompensas-apagadas': 'El tiempo extra está apagado.',
        'sin-saldo': 'No te alcanzan las estrellas.',
        'tope-diario': 'Hoy ya llegaste al tope.',
        'retos-pendientes': 'Primero haz tus retos.',
        'sin-limite': 'Hoy no tiene límite.',
        'app-no-controlada': 'No encontré esa app.',
      },
      error: 'Algo salió mal. Intenta otra vez.',
    },
    insignias: {
      titulo: 'Mis medallas',
      categorias: 'Por categoría',
      especiales: 'Rachas y días perfectos',
      niveles: { bronce: 'Bronce', plata: 'Plata', oro: 'Oro' },
      ganada: '¡Ganada!',
      completa: '¡Las tienes todas!',
      progreso: (hechos, meta) => `${hechos} de ${meta}`,
      nombre: (insignia, nombreBloque) =>
        insignia.tipo === 'bloque' ? nombreBloque
        : insignia.tipo === 'racha' ? `Racha de ${insignia.meta} días`
        : insignia.meta === 1 ? 'Día perfecto' : `${insignia.meta} días perfectos`,
    },
  },

  // ---------- Celebraciones (al aprobar un reto o ganar una insignia) ----------
  celebracion: {
    reto: {
      titulo: (estrellas) => (estrellas > 0 ? `¡Ganaste ${estrellas} ${plural(estrellas, 'estrella', 'estrellas')}!` : '¡Reto hecho!'),
      frases: ['¡Lo hiciste muy bien!', '¡Qué buen trabajo!', '¡Sigue así!', '¡Eres increíble!'],
    },
    insignia: { titulo: '¡Nueva insignia!' },
    boton: '¡Genial!',
  },

  // ---------- Leer en voz alta e imágenes (mantén presionado 3 segundos) ----------
  // Barra de juego de arriba (se lee en voz alta al mantener presionado)
  juego: {
    estrellas: (n) => `${n} ${plural(n, 'estrella', 'estrellas')}. Ver mis premios.`,
    racha: (n) => `${n} ${plural(n, 'día seguido', 'días seguidos')}. Ver mis premios.`,
    medallas: (n) => `${n} ${plural(n, 'medalla', 'medallas')}. Ver mis premios.`,
    barra: (hechos, total) => `Retos de hoy: ${hechos} de ${total}`,
    dia: 'Modo día',
    noche: 'Modo noche',
  },
  // Paso a paso de un reto (desde la pantalla de app dormida)
  pasosReto: {
    cargando: 'Astri está pensando…',
    tomarFoto: 'Tomar foto',
    cerrar: 'Cerrar',
    // Si no hay internet o IA, unos pasos sencillos que sirven para cualquier reto
    genericos: [
      { texto: 'Mira bien tu reto', emoji: '👀', pictograma: null },
      { texto: 'Hazlo con calma', emoji: '💪', pictograma: null },
      { texto: 'Toma la foto', emoji: '📸', pictograma: 7107 },
    ],
  },

  // Momento del día (en lugar de horas con am/pm)
  momentos: { manana: 'Mañana', tarde: 'Tarde', noche: 'Noche' },
  lector: {
    ayuda: 'Mantén presionado para escuchar.',
    masImagenes: 'Ver más imágenes',
    menosImagenes: 'Ver menos imágenes',
    leyendo: 'Escuchando…',
  },
}