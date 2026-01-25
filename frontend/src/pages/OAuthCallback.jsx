import { useEffect, useMemo } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import {
  setToken,
  setUserEmail,
  setUserName,
  setAuthProvider,
  setAvatar,
} from '../utils/auth.js'

function OAuthCallback() {
  const location = useLocation()
  const navigate = useNavigate()
  // Parseamos los parámetros del callback una sola vez por navegación.
  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  )
  // Derivamos el estado y el mensaje de error a partir de la query recibida.
  const error = useMemo(() => {
    if (params.get('error')) return params.get('error')
    if (!params.get('token')) return 'No se recibió el token de autenticación.'
    return ''
  }, [params])
  const token = params.get('token')
  const email = params.get('email')
  const name = params.get('name')
  const provider = params.get('provider')
  const avatar = params.get('avatar')
  const status = error ? 'error' : 'success'
  const statusMessage = error
    ? error
    : 'Inicio de sesión exitoso con GitHub. Redirigiendo...'

  useEffect(() => {
    // Guardamos los datos de sesión y programamos la redirección si todo salió bien.
    if (error) return

    setToken(token)
    if (email) setUserEmail(email)
    if (name) setUserName(name)
    if (provider) setAuthProvider(provider)
    if (avatar) setAvatar(avatar)

    const redirectTimer = window.setTimeout(
      () => navigate('/protected', { replace: true }),
      2000,
    )

    return () => window.clearTimeout(redirectTimer)
  }, [error, token, email, name, provider, avatar, navigate])

  return (
    <section className="card narrow oauth-processing">
      <div
        className={`oauth-icon ${status === 'success' ? 'done' : ''} ${
          status === 'error' ? 'error' : ''
        }`}
        aria-hidden="true"
      >
        {status === 'success' ? '✓' : status === 'error' ? '!' : ''}
      </div>
      <h2>Procesando autenticación</h2>
      <p className="subtitle">{statusMessage}</p>
      {error && (
        <>
          <p className="alert error">{error}</p>
          <Link className="primary" to="/login">
            Volver al inicio
          </Link>
        </>
      )}
    </section>
  )
}

export default OAuthCallback
