# Aster en Android (Galaxy A36 5G)

La app de Android es la misma página de Aster dentro de una app nativa (Capacitor 9).
La app abre la página que sirve Vite en la PC, así que cada cambio en `src/` se ve en el teléfono
sin reinstalar. Solo hay que volver a instalar cuando cambie algo de `android/` (Java, permisos).

Lo nativo que ya hace:

- Lee las apps instaladas del teléfono (las que tienen ícono en el menú), con su nombre e ícono.
  Plugin: `android/app/src/main/java/mx/escom/aster/AppsInstaladasPlugin.java`.
- Cada vez que se abre la vista del niño, manda esa lista al servidor (`POST /api/dispositivo/apps`).
  En el tutor, **Apps → Agregar app** muestra entonces la lista real en lugar de la simulada.
- La foto de evidencia abre la cámara del teléfono (pide permiso la primera vez).

- **Bloquea de verdad.** Un servicio en primer plano revisa cada segundo qué app está abierta
  (permiso "Acceso a datos de uso") y cada 8 s le pregunta al servidor las reglas del día
  (`GET /api/dispositivo/reglas`). Si la app está bloqueada pone encima una pantalla
  (permiso "Mostrar sobre otras apps") con **Ver mis retos** o **Salir**.
- **Cuenta los minutos.** Cuando el tutor aprueba todos los retos de una app, el niño tiene sus minutos del día.
  El teléfono va descontando y reporta el tiempo usado (`POST /api/dispositivo/uso`); al llegar a 0 la app
  se vuelve a bloquear con "Se acabó el tiempo". El tutor ve en **Apps** cuánto lleva usado hoy.
- Una app sin actividades ese día queda libre y sin límite. Las apps nuevas o los cambios aplican **desde mañana**.

Código: `ServicioBloqueo.java`, `PantallaBloqueoNativa.java`, `BloqueoPlugin.java` y las reglas en `src/utils/reglas.js`
(las mismas para la página y el servidor).

Limitación de la demo: un niño que sepa entrar a Ajustes podría quitar los permisos o forzar el cierre de Aster.
Evitarlo requiere que Aster sea administrador del dispositivo (Device Owner), que queda fuera de este prototipo.

## Activar el bloqueo en el teléfono (una vez, lo hace un adulto)

Al abrir Aster en el teléfono aparece la tarjeta **"Un adulto debe activar el bloqueo"**:

1. **Acceso a datos de uso → Activar**: se abre Ajustes; toca **Aster** y enciende **Permitir acceso al uso**. Regresa.
2. **Mostrar sobre otras apps → Activar**: enciende **Permitir**. Regresa.
3. **Notificaciones → Activar** (opcional): toca **Permitir**.

Con los dos primeros la tarjeta desaparece, el servicio arranca y aparece el aviso fijo
"Aster está cuidando tus apps". Si Ajustes dice que el permiso está **restringido** (Android 13+ con apps
instaladas desde la PC): Ajustes → Aplicaciones → Aster → menú ⋮ arriba a la derecha → **Permitir ajustes restringidos**,
y vuelve a intentar.

## 1. Instalar Android Studio (una sola vez)

1. Descarga la versión más reciente de https://developer.android.com/studio (Capacitor 9 pide 2026.1.1 o más nueva).
2. Instálalo con las opciones de siempre. Al abrirlo por primera vez elige **Standard**:
   descarga el SDK de Android y su propio Java, no hay que instalar nada más.

## 2. Preparar el Galaxy A36 (una sola vez)

1. **Ajustes → Acerca del teléfono → Información de software**.
2. Toca **Número de compilación** 7 veces y pon tu PIN. Aparece "Modo de desarrollador activado".
3. Regresa a **Ajustes**: hasta abajo está **Opciones de desarrollador**. Entra y activa **Depuración USB**.
4. Conecta el teléfono a la PC con un cable USB-C que pase datos (no solo carga).
5. En el teléfono sale "¿Permitir depuración USB?": marca **Permitir siempre desde esta computadora** y toca **Permitir**.

## 3. Correr la app

El teléfono y la PC deben estar en la misma red Wi-Fi.

```powershell
npm run dev:telefono
```

En otra terminal:

```powershell
npm run android:abrir
```

1. Android Studio abre la carpeta `android`. La primera vez tarda varios minutos (Gradle descarga cosas).
   Si pide instalar un SDK o actualizar algo, acepta.
2. Arriba, en la lista de dispositivos, elige **Samsung SM-A366…** (tu Galaxy A36).
3. Toca **Run ▶**. La app **Aster** se instala y se abre en el teléfono.
4. En el teléfono elige **Soy niño**. En la PC abre el tutor (`http://localhost:5173/#/tutor`),
   ve a **Apps → Agregar app** y verás las apps reales del teléfono.

## Si algo falla

- **Pantalla en blanco o "no se puede conectar"**: revisa que `npm run dev:telefono` esté corriendo y que la IP
  de la PC siga siendo `192.168.100.7` (`ipconfig` en PowerShell). Si cambió:
  ```powershell
  $env:ASTER_URL='http://NUEVA-IP:5173'; npm run android:sync
  ```
  y vuelve a darle **Run ▶**.
- **El teléfono no aparece en Android Studio**: desconecta y conecta el cable, y revisa que aceptaste el aviso de depuración USB.
- **Windows pregunta por el firewall** para Node.js: permite el acceso en **redes privadas**.

## Dónde queda el APK (proyecto en OneDrive)

OneDrive bloqueaba los archivos que Gradle genera ("Unable to delete directory", "not a regular file").
Por eso, cuando el proyecto está dentro de OneDrive, la compilación se guarda fuera, en
`C:\Users\<usuario>\AsterBuild` (se puede cambiar con la variable `ASTER_BUILD_DIR`). El APK queda en:

```
%USERPROFILE%\AsterBuild\app\outputs\apk\debug\app-debug.apk
```

El ícono de la app es Astri sobre un cielo morado con estrellas (`res/mipmap-*`). El mismo dibujo
está en `public/icono-aster.svg` y se usa como ícono de la pestaña del navegador.

## Aster en internet (Render)

Para que la app funcione fuera de casa, el servidor corre en Render con `render.yaml`:

1. Sube el código a GitHub.
2. En render.com: **New → Blueprint**, elige el repositorio y Render lee `render.yaml`.
3. Escribe en el panel las variables `GEMINI_API_KEY` (tu clave de Gemini) y `ASTER_CLAVE` (la clave para entrar a Aster).
4. Cuando Render dé la dirección (`https://….onrender.com`), compila la app apuntando a ella:
   `$env:ASTER_URL='https://….onrender.com'; npm run android:sync` y luego `gradlew assembleDebug`.

Con `ASTER_CLAVE` puesta, cada teléfono o navegador pide la clave una sola vez. En la PC, sin esa variable, no se pide nada.
Limitaciones del plan gratis: se duerme tras 15 min sin uso (tarda ~1 min en despertar) y borra los datos y fotos cada vez que se reinicia.
