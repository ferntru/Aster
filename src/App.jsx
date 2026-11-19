import { Routes, Route } from 'react-router-dom'
import { Star, ShieldCheck } from 'lucide-react'
import { ActividadesProvider } from './context/ActividadesContext'
import Dock from './components/Dock'
import Calendario from './pages/Calendario'
import Apps from './pages/Apps'
import EnConstruccion from './pages/EnConstruccion'

export default function App() {
  return (
    <ActividadesProvider>
      <Dock />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Calendario />} />
          <Route path="/apps" element={<Apps />} />
          <Route path="/estrellas" element={<EnConstruccion Icono={Star} titulo="Historial y estrellas" />} />
          <Route path="/tutor" element={<EnConstruccion Icono={ShieldCheck} titulo="Vista del tutor" />} />
        </Routes>
      </main>
    </ActividadesProvider>
  )
}