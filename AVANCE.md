# Aster: avance de la sesión del 3 de diciembre de 2026

Proyecto de Interacción Humano-Máquina (ESCOM). **Aster** ayuda a niños (desde 7 años, con enfoque en
discapacidad) a cumplir sus actividades diarias: las apps del teléfono del niño se quedan **bloqueadas**
hasta que toma una foto de cada reto, la IA la revisa y el tutor la aprueba.

## 0. Punto de partida (primer avance)

- Solo era una **página web** (React + Vite) con un menú flotante (dock): Calendario, Apps,
  "Estrellas" y "Tutor" (estas dos decían "En construcción").
- Las vistas del niño y del tutor estaban **mezcladas** en las mismas pantallas.
- Había 6 actividades fijas y 3 apps de ejemplo escritas en el código (`src/data/actividades.js`).
- No había forma de agregar o editar actividades, ni de elegir días de repetición.
- La revisión de la foto con IA era **simulada** (un resultado inventado).
- Los datos vivían solo en la memoria del navegador: al recargar o en otra pestaña se perdían.
- Ya existían la mascota **Astri**, la paleta ciruela, el modal de evidencia y la pantalla de bloqueo (de demostración).

## 1. Qué se hizo hoy, en orden

### 1.1 Reestructura: una vista para el niño y otra para el tutor

- **Pantalla temporal de rol** (`/`): elegir **Soy niño** o **Soy tutor** y abrir cada vista en su propia pestaña.
  Se quitará cuando haya inicio de sesión.
- **Niño** (`/nino`), una sola pantalla simple:
  - Astri con frases muy cortas ("¡Hola! Hoy tienes 5 retos.", "¡Lo lograste!").
  - Carrusel **Mis apps** con candado y avance ("2 de 3", "¡Lista! 30 min").
  - **Mis retos** de HOY ordenados por hora, con estrellas y las apps que desbloquea cada uno.
- **Tutor** (`/tutor`), sin Astri y con pestañas **Calendario / Actividades / Apps**:
  - El calendario abre en hoy.
  - Marca con un globo los días que tienen fotos por aprobar.
- Se eliminaron el dock, las páginas "En construcción" y el contexto viejo.

### 1.2 Actividades y apps editables

- Catálogo de **60 actividades predeterminadas**, 10 por categoría: escuela, hogar, deporte, creatividad,
  ciencia y bienestar. Se eligieron para que sean fáciles de comprobar con una foto. También se pueden crear propias.
- Cada actividad tiene:
  - ícono, categoría y hora
  - evidencia esperada
  - **estrellas (0 a 5)**
  - qué apps desbloquea
- Repetición:
  - **todos los días**
  - **días de la semana**, como las alarmas del iPhone
  - **un día único**, con su fecha
- Filtros por categoría y por app.
- **Editar o quitar solo aplica de mañana en adelante**: hoy y el pasado no cambian. Cada actividad y app
  guarda versiones con fecha de inicio.
- Sección **Apps** del tutor: elegir apps del teléfono del niño y los minutos que se desbloquean al
  cumplir la meta del día. Los cambios también aplican desde mañana.
- El tutor puede **ver la foto y la revisión** de cada actividad, también de las ya aprobadas.

### 1.3 Base de datos, servidor y la IA real con Gemini

- Nuevo **servidor Node + Express** con **SQLite**. Los datos y las fotos ya se guardan en disco.
- Las pestañas del niño y del tutor se **sincronizan al momento**.
- Revisión de fotos con la **API gratuita de Gemini**. La clave va solo en el servidor (`.env`).
- Si Gemini falla **no se inventa un resultado**: la foto llega al tutor como "Pendiente de revisar".
  Antes la IA simulada llegó a aprobar con 96% una foto sin cama.
- La demo arranca sin registros aprobados: todo empieza como "Sin enviar".
- Se corrigió el contador del calendario, que mostraba 1 cuando había 2 por aprobar.

### 1.4 Mensaje del tutor y lenguaje para niños

- Al **pedir otra foto**, el tutor escribe un mensaje corto (hay sugerencias).
- El niño ve el mensaje y el botón **Otra foto**.
- Todos los textos del niño se reescribieron cortos y fáciles. Al niño no se le muestran porcentajes ni datos técnicos.

### 1.5 Diseño para teléfono

Se ajustó todo para pantallas de ~384 px (Galaxy A36), a partir de capturas del teléfono:
- títulos de los retos que ya no se parten palabra por palabra
- el botón de foto pasa abajo, a todo lo ancho
- pestañas del tutor que caben completas
- ventanas que suben desde abajo sin salirse de la pantalla
- fotos de evidencia de tamaño razonable

### 1.6 App de Android con lista real de apps

- Se agregó **Capacitor 9** (carpeta `android/`). La app abre la página que corre en la PC, así que los cambios
  de la página se ven sin reinstalar.
- Plugin nativo **AppsInstaladas**: lee las apps del teléfono con su nombre e ícono y las manda al servidor.
- En el tutor, **Agregar app** muestra la **lista real** del teléfono. Antes era una lista inventada.
- La foto abre la cámara del teléfono.

### 1.7 Bloqueo real de apps

- **ServicioBloqueo**: servicio de Android que revisa cada segundo qué app está abierta y pregunta al servidor
  qué está bloqueado hoy.
- **Pantalla de bloqueo nativa** encima de la app: "YouTube está dormido", con **Ver mis retos** o **Salir**.
- **Minutos ganados**: al aprobar todos los retos de una app, el niño tiene sus minutos del día. El teléfono los
  descuenta, al llegar a 0 muestra "Se acabó el tiempo", y el tutor ve en **Apps** cuánto lleva usado.
- Tarjeta **"Un adulto debe activar el bloqueo"** en la app, para dar los permisos necesarios.

### Regla de desbloqueo (resultado final)

- Una app se desbloquea cuando **todas** las actividades de ese día que la desbloquean están **aprobadas**.
- Luego el niño tiene sus **minutos del día**; al acabarse, se vuelve a bloquear.
- Una app sin actividades ese día queda libre y sin límite.

---

## 2. Cómo está hecho

```
Teléfono del niño (app Android)            PC
┌──────────────────────────────┐          ┌───────────────────────────────────────┐
│ WebView con la página React   │ ── http ─▶ Vite :5173 (página + proxy /api)     │
│ Plugins nativos:              │          │   └─▶ Servidor Node/Express :3001     │
│  · AppsInstaladas             │          │         · SQLite (datos y fotos)      │
│  · Bloqueo (permisos)         │          │         · Gemini (revisa las fotos)   │
│ ServicioBloqueo + pantalla    │ ── http ─▶         · Reglas del día por app      │
│ encima de la app bloqueada    │          └───────────────────────────────────────┘
└──────────────────────────────┘          Navegador del tutor ── http ─▶ Vite :5173
```

| Parte | Tecnología | Dónde |
|---|---|---|
| Página (niño y tutor) | React 19, Vite 8, react-router (HashRouter), lucide-react, fuente Nunito | `src/` |
| Servidor | Node 24 + Express 5 | `server/index.js` |
| Base de datos | SQLite incluido en Node (`node:sqlite`), sin instalar nada | `server/db.js` → `server/datos/aster.db` |
| Fotos de evidencia | JPEG comprimido (máx. 640 px) guardado en disco | `server/datos/fotos/` |
| Revisión con IA | API gratuita de Google Gemini (modelo `gemini-flash-lite-latest`) | `server/gemini.js` |
| Sincronización | Server-Sent Events: lo que hace el niño aparece al momento en el tutor y al revés | `/api/eventos` |
| App de Android | Capacitor 9 | `android/`, `capacitor.config.js` |
| Reglas de desbloqueo | Mismo código para la página y el servidor | `src/utils/reglas.js` |

### Datos

- `apps`, `actividades`: cada una guarda **versiones** con fecha de inicio (`desde`); así un cambio aplica
  desde mañana sin alterar el historial.
- `registros`: por actividad y día: estado (pendiente / por aprobar / aprobada), foto, opinión de la IA,
  horas, estrellas y mensaje del tutor.
- `dispositivo_apps`: apps instaladas que reportó el teléfono (nombre e ícono).
- `uso`: segundos que el niño usó cada app por día.

### IA (Gemini)

- La clave va **solo en el servidor**, en el archivo `.env` (que no se sube a git). Nunca en la página.
- El servidor manda la foto y la evidencia esperada; Gemini responde: **probable**, **dudosa** o **no cumplida**,
  con un motivo corto para niños.
- Si Gemini falla (sin clave, límite, sin internet), **no se inventa un resultado**: la foto llega al tutor
  como "Pendiente de revisar". **Siempre decide el tutor.**
- Nivel gratuito: Google puede usar los datos enviados para mejorar sus productos, así que conviene
  fotografiar objetos (la cama, la libreta) y no caras.

### App de Android (nativo)

- **AppsInstaladasPlugin**: lee las apps con ícono en el menú del teléfono. Al abrir la vista del niño se mandan al servidor.
- **BloqueoPlugin**: revisa y abre los permisos, arranca el servicio y abre apps.
- **ServicioBloqueo** (servicio en primer plano):
  - Cada segundo revisa qué app está abierta (permiso *Acceso a datos de uso*).
  - Cada 8 s pide al servidor las reglas de hoy (`GET /api/dispositivo/reglas`).
  - Descuenta los minutos y reporta el uso (`POST /api/dispositivo/uso`).
- **PantallaBloqueoNativa**: tapa la app bloqueada (permiso *Mostrar sobre otras apps*) con **Ver mis retos** o **Salir**.

---

## 3. Cómo ejecutarlo en la PC

Requisitos: **Node.js 24** o más nuevo.

1. En la carpeta del proyecto:
   ```powershell
   npm install
   ```
2. Para la IA, copia `.env.example` como `.env` y pon tu clave de Google AI Studio
   (https://aistudio.google.com/apikey) en `GEMINI_API_KEY=`. Sin clave también funciona: las fotos van directo al tutor.
3. Inicia la página y el servidor juntos:
   ```powershell
   npm run dev
   ```
4. Abre http://localhost:5173 y elige Niño o Tutor (uno en cada pestaña).

Para abrirlo desde un teléfono en la misma red Wi-Fi usa `npm run dev:telefono` y entra a `http://IP-DE-TU-PC:5173`
(la IP se ve con `ipconfig`). Para borrar todo y volver a los datos de ejemplo: botón **Reiniciar datos de ejemplo**
en la pantalla inicial.

---

## 4. Cómo instalarlo en un teléfono Android

Guía detallada en `ANDROID.md`. Resumen:

1. **Android Studio** (versión más reciente, configuración *Standard*).
2. En el teléfono (Samsung): Ajustes → Acerca del teléfono → Información de software → tocar **Número de compilación**
   7 veces → Opciones de desarrollador → activar **Depuración USB**. Conectar por cable y aceptar el aviso.
3. En la PC: `npm run dev:telefono` y luego `npm run android:abrir`. En Android Studio elegir el teléfono y **Run ▶**.
4. Si la IP de la PC no es `192.168.100.7`, antes ejecutar:
   ```powershell
   $env:ASTER_URL='http://TU-IP:5173'; npm run android:sync
   ```
5. En la app, un adulto activa los permisos desde la tarjeta **"Un adulto debe activar el bloqueo"**:
   *Acceso a datos de uso*, *Mostrar sobre otras apps* y (opcional) *Notificaciones*.

### Problemas que encontramos y cómo se resolvieron

| Problema | Causa | Solución |
|---|---|---|
| Gradle no sincroniza: "Your project path contains non-ASCII characters" | La ruta tiene `6°`, `Interacción`, `Máquina` | Ya está `android.overridePathCheck=true` en `android/gradle.properties` |
| Samsung no deja instalar por USB | **Bloqueador automático** (Auto Blocker) de Samsung activado | Ajustes → Seguridad y privacidad → Bloqueador automático → desactivar mientras se prueba |
| La app muestra `net::ERR_LOCAL_NETWORK_PERMISSION_MISSING` | Android 17 pide permiso para conectarse a equipos de la red local (la PC) | La app ya lo pide al abrir: tocar **Permitir** en "dispositivos cercanos". Si se negó: Ajustes → Aplicaciones → Aster → Permisos → Dispositivos cercanos |
| Las apps abren sin bloquearse | Faltan los permisos de uso y de superposición, o está instalada una versión vieja | Activarlos desde la tarjeta de la app; volver a dar **Run ▶** para instalar la versión nueva |
| Un permiso aparece como "restringido" | Android protege estos permisos en apps instaladas desde la PC | Ajustes → Aplicaciones → Aster → ⋮ → **Permitir ajustes restringidos** |
| Pantalla en blanco en el teléfono | La PC no está sirviendo la página o cambió la IP | Revisar `npm run dev:telefono`, la misma red Wi-Fi y la IP |
| La cámara en vivo no aparece en el navegador del teléfono | Sin HTTPS el navegador no permite la cámara en vivo | El botón abre la cámara normal del teléfono; en la app de Android funciona igual |

---

## 5. Limitaciones actuales

- **Una sola familia y sin cuentas**: no hay inicio de sesión; el niño se llama "David" en los textos.
- **La app depende de la PC**: el teléfono carga la página desde la PC en la misma red Wi-Fi.
  Para usarla fuera de casa habría que publicar el servidor en internet (por ejemplo con HTTPS en la nube).
- **El bloqueo se puede saltar** si el niño sabe entrar a Ajustes y quitar los permisos o forzar el cierre de Aster.
  Evitarlo requiere que Aster sea administrador del dispositivo (Device Owner).
- Si el teléfono se reinicia, el bloqueo vuelve a arrancar al abrir Aster (todavía no arranca solo al encender).
- **Solo Android**: en iPhone se necesitaría la API de Screen Time con permiso especial de Apple y una Mac.
- En la web, la lista de apps del tutor es de ejemplo hasta que se conecta el teléfono.
- La IA del nivel gratuito tiene límite de peticiones por minuto y por día.

## 6. Pendientes / ideas siguientes

- Inicio de sesión para tutor y niño (y quitar la pantalla temporal de rol).
- Historial y canje de estrellas.
- Arranque automático del bloqueo al encender el teléfono.
- Servidor en la nube para que funcione fuera de la red de casa.
- Pruebas de usabilidad con niños y tutores, y ajustes de accesibilidad (tamaño de letra, lectura en voz alta).

---

## 7. Mapa de archivos

```
src/
  pages/SeleccionRol.jsx          Pantalla temporal Niño / Tutor
  pages/nino/VistaNino.jsx        Vista del niño
  pages/tutor/                    Calendario, Actividades, Apps
  components/                     Modal de foto, pantalla de bloqueo, formulario, permisos...
  context/AsterContext.jsx        Estado compartido y llamadas al servidor
  data/plantillas.js              60 actividades predeterminadas
  data/catalogo.js                Categorías, íconos y textos
  utils/reglas.js                 Regla de desbloqueo (página y servidor)
  utils/nativo.js                 Puente con los plugins de Android
server/
  index.js, db.js, gemini.js      API, base de datos y revisión con IA
android/app/src/main/java/mx/escom/aster/
  AppsInstaladasPlugin.java, BloqueoPlugin.java, ServicioBloqueo.java, PantallaBloqueoNativa.java, MainActivity.java
ANDROID.md                        Guía de instalación en Android
```
