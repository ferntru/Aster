// Puente con la app de Android (Capacitor). En el navegador nada de esto existe y
// esAppNativa() regresa false, así la página sigue funcionando igual que antes.
import { Capacitor, registerPlugin } from '@capacitor/core'

// Plugin propio: android/app/src/main/java/mx/escom/aster/AppsInstaladasPlugin.java
const AppsInstaladas = registerPlugin('AppsInstaladas')

export const esAppNativa = () => Capacitor.isNativePlatform()

// Categorías de Android (ApplicationInfo.CATEGORY_*) en palabras
const TIPOS = {
  0: 'Juego', 1: 'Música', 2: 'Video', 3: 'Fotos', 4: 'Red social',
  5: 'Noticias', 6: 'Mapas', 7: 'Productividad', 8: 'Accesibilidad',
}

// Apps con ícono en el menú del teléfono: [{ paquete, nombre, tipo, icono (PNG en base64) }]
export async function leerAppsInstaladas() {
  const { apps } = await AppsInstaladas.listar()
  return apps.map((a) => ({
    paquete: a.paquete,
    nombre: a.nombre,
    tipo: TIPOS[a.categoria] ?? (a.sistema ? 'Del sistema' : 'App'),
    icono: a.icono,
  }))
}

// Plugin propio: android/app/src/main/java/mx/escom/aster/BloqueoPlugin.java
const Bloqueo = registerPlugin('Bloqueo')

// { usoApps, superposicion, notificaciones, activo }
export const permisosBloqueo = () => Bloqueo.permisos()
// cual: 'uso' | 'superposicion' | 'notificaciones'
export const abrirAjusteBloqueo = (cual) => Bloqueo.abrirAjuste({ cual })
export const iniciarBloqueo = () => Bloqueo.iniciar()
export const abrirAppNativa = (paquete) => Bloqueo.abrirApp({ paquete })
