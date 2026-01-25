import { Navigate } from 'react-router-dom'
import { getToken } from '../utils/auth.js'

function ProtectedRoute({ children }) {
  // Bloquea el acceso a rutas privadas cuando no existe un token de sesión.
  const token = getToken()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
