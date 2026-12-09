import { Routes, Route, Navigate } from 'react-router-dom'
import { AsterProvider } from './context/AsterContext'
import SeleccionRol from './pages/SeleccionRol'
import VistaNino from './pages/nino/VistaNino'
import LayoutTutor from './pages/tutor/LayoutTutor'
import CalendarioTutor from './pages/tutor/CalendarioTutor'
import ActividadesTutor from './pages/tutor/ActividadesTutor'
import AppsTutor from './pages/tutor/AppsTutor'
import PremiosTutor from './pages/tutor/PremiosTutor'

export default function App() {
  return (
    <AsterProvider>
      <Routes>
        {/* Temporal: elegir rol para abrir cada vista en su propia pestaña */}
        <Route path="/" element={<SeleccionRol />} />
        <Route path="/nino" element={<VistaNino />} />
        <Route path="/tutor" element={<LayoutTutor />}>
          <Route index element={<CalendarioTutor />} />
          <Route path="actividades" element={<ActividadesTutor />} />
          <Route path="apps" element={<AppsTutor />} />
          <Route path="premios" element={<PremiosTutor />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AsterProvider>
  )
}