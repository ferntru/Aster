
// La app de Android abre la página que sirve Vite en la PC (npm run dev:telefono),
// así cada cambio se ve en el teléfono sin reinstalar y /api pasa por el proxy de Vite.
// Si la IP de tu PC cambia, en PowerShell: $env:ASTER_URL='http://NUEVA-IP:5173'; npm run android:sync
// Para usar el servidor en internet (Render): $env:ASTER_URL='https://TU-SERVICIO.onrender.com'; npm run android:sync
const url = process.env.ASTER_URL || 'http://192.168.100.7:5173'

/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'mx.escom.aster',
  appName: 'Aster',
  webDir: 'dist',
  server: {
    url,
    cleartext: true, // la red local usa http, no https
  },
}

export default config
