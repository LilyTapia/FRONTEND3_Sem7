import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../app/globals.css'
import Background from '../components/Background'
import Shell from '../components/Shell'

export const metadata: Metadata = {
  title: 'Portal de acceso - Agencia de Viajes Oeste',
  description:
    'Renderizado desde el servidor con Next.js, autenticación segura y gestión de solicitudes de viaje.',
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="es">
      <body>
        <Background />
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
