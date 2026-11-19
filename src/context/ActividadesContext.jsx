import { createContext, useContext, useState } from 'react'
import { actividadesIniciales } from '../data/actividades'

const ActividadesContext = createContext(null)

export function ActividadesProvider({ children }) {
  const [actividades, setActividades] = useState(actividadesIniciales)

  const cambiar = (id, cambios) =>
    setActividades((lista) => lista.map((a) => (a.id === id ? { ...a, ...cambios } : a)))

  const valor = {
    actividades,
    estrellas: actividades.filter((a) => a.estado === 'aprobada').length * 3,
    enviarEvidencia: (id, ia) => cambiar(id, { estado: 'revision', ia }),
    aprobar: (id) => cambiar(id, { estado: 'aprobada' }),
    rechazar: (id) => cambiar(id, { estado: 'pendiente', ia: null }),
  }

  return <ActividadesContext.Provider value={valor}>{children}</ActividadesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useActividades() {
  return useContext(ActividadesContext)
}