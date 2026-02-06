import '../app/globals.css'
import Background from '../components/Background.jsx'
import Shell from '../components/Shell.jsx'

export const metadata = {
  title: 'Portal de acceso - Agencia de Viajes Oeste',
  description:
    'Renderizado desde el servidor con Next.js, autenticación segura y gestión de solicitudes de viaje.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Background />
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
