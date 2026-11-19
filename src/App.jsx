import { Routes, Route } from 'react-router-dom'
import BarraLateral from './components/BarraLateral'
import Calendario from './pages/Calendario'
import EnConstruccion from './pages/EnConstruccion'

export default function App() {
  return (
    <div className="app">
      <BarraLateral />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Calendario />} />
          <Route path="/bloqueo" element={<EnConstruccion icono="🔒" titulo="Pantalla de bloqueo" />} />
          <Route path="/evidencia" element={<EnConstruccion icono="📸" titulo="Evidencia con foto" />} />
          <Route path="/tutor" element={<EnConstruccion icono="👨‍👩‍👦" titulo="Vista del tutor" />} />
          <Route path="/historial" element={<EnConstruccion icono="⭐" titulo="Historial y estrellas" />} />
        </Routes>
      </main>
    </div>
  )
}