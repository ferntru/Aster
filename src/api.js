// Comunicación con el servidor de Aster (server/index.js)

async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(ruta, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...opciones.headers },
  })
  const cuerpo = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    const error = new Error(cuerpo.error || `Error ${respuesta.status}`)
    error.codigo = cuerpo.error
    throw error
  }
  return cuerpo
}

const enviar = (metodo, ruta, datos) => pedir(ruta, { method: metodo, body: datos && JSON.stringify(datos) })

export const api = {
  estado: () => pedir('/api/estado'),
  entrar: (clave) => enviar('POST', '/api/entrar', { clave }),
  guardarApp: (app) => enviar('PUT', `/api/apps/${app.id}`, app),
  borrarApp: (id) => enviar('DELETE', `/api/apps/${id}`),
  guardarActividad: (a) => enviar('PUT', `/api/actividades/${a.id}`, a),
  borrarActividad: (id) => enviar('DELETE', `/api/actividades/${id}`),
  guardarRegistro: (id, fecha, r) => enviar('PUT', `/api/registros/${id}/${fecha}`, r),
  reiniciar: () => enviar('POST', '/api/reiniciar'),
  validar: (datos) => enviar('POST', '/api/validar', datos),
  pasos: (datos) => enviar('POST', '/api/pasos', datos),
  reportarApps: (apps) => enviar('POST', '/api/dispositivo/apps', { apps }),
  // Recompensas: canjear estrellas por tiempo extra (el error trae un código en error.codigo)
  canjear: (paquete) => enviar('POST', '/api/canjes', { paquete }),
  guardarRecompensas: (config) => enviar('PUT', '/api/recompensas', config),
  guardarCambiosManana: (activo) => enviar('PUT', '/api/ajustes/cambios-manana', { activo }),
}

export function escucharCambios(alCambiar) {
  const fuente = new EventSource('/api/eventos')
  fuente.onmessage = alCambiar
  return () => fuente.close()
}