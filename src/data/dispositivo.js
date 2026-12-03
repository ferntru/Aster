// SIMULADO: apps "instaladas" en el dispositivo del niño.
// Una página web no puede leer las apps instaladas en un teléfono o tableta. En la versión
// nativa (por ejemplo Android con PackageManager) esta lista vendría del propio dispositivo.

export const appsInstaladas = [
  { paquete: 'com.roblox.client',             nombre: 'Roblox',       icono: 'juego',     tipo: 'Juego' },
  { paquete: 'com.google.android.youtube',    nombre: 'YouTube',      icono: 'video',     tipo: 'Video' },
  { paquete: 'com.mojang.minecraftpe',        nombre: 'Minecraft',    icono: 'pico',      tipo: 'Juego' },
  { paquete: 'com.netflix.mediaclient',       nombre: 'Netflix',      icono: 'tele',      tipo: 'Video' },
  { paquete: 'com.google.android.apps.youtube.kids', nombre: 'YouTube Kids', icono: 'clips', tipo: 'Video' },
  { paquete: 'com.disney.disneyplus',         nombre: 'Disney+',      icono: 'castillo',  tipo: 'Video' },
  { paquete: 'com.zhiliaoapp.musically',      nombre: 'TikTok',       icono: 'pelicula',  tipo: 'Video' },
  { paquete: 'com.supercell.brawlstars',      nombre: 'Brawl Stars',  icono: 'espadas',   tipo: 'Juego' },
  { paquete: 'com.innersloth.spacemafia',     nombre: 'Among Us',     icono: 'cohete',    tipo: 'Juego' },
  { paquete: 'com.dts.freefireth',            nombre: 'Free Fire',    icono: 'corona',    tipo: 'Juego' },
  { paquete: 'com.ea.game.pvzfree_row',       nombre: 'Plants vs. Zombies', icono: 'fantasma', tipo: 'Juego' },
  { paquete: 'com.gameloft.asphalt9',            nombre: 'Asphalt',      icono: 'carro',     tipo: 'Juego' },
  { paquete: 'com.spotify.music',             nombre: 'Spotify',      icono: 'audifonos', tipo: 'Música' },
  { paquete: 'com.whatsapp',                  nombre: 'WhatsApp',     icono: 'chat',      tipo: 'Mensajes' },
  { paquete: 'com.instagram.android',         nombre: 'Instagram',    icono: 'camara',    tipo: 'Red social' },
  { paquete: 'com.pluto.tv',                  nombre: 'Pluto TV',     icono: 'palomitas', tipo: 'Video' },
]

export const infoApp = (paquete) =>
  appsInstaladas.find((a) => a.paquete === paquete) ?? { paquete, nombre: paquete, icono: 'juego', tipo: 'App' }
