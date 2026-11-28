import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

// Guardia de rutas: solo deja ver la ruta si hay un usuario autenticado.
function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  // Firebase todavía está revisando si hay sesión guardada: no decidimos nada aún.
  if (loading) {
    return <p>Verificando sesión...</p>
  }

  // No hay usuario: redirigimos al login y guardamos desde dónde venía.
  // "replace" evita que el botón "atrás" vuelva a la página bloqueada.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Hay usuario: dejamos pasar y se dibuja la ruta que está adentro (Outlet).
  return <Outlet />
}

export default ProtectedRoute