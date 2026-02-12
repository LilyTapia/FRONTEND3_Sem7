"use client"

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { href: '/login', label: 'Login' },
  { href: '/register', label: 'Registro' },
  { href: '/protected', label: 'Zona protegida' },
  { href: '/solicitudes', label: 'Solicitudes de viaje' },
]

type ShellProps = {
  children: ReactNode
}

function Shell({ children }: ShellProps) {
  const pathname = usePathname()

  return (
    <div className="app">
      <header className="app-header">
        <p className="eyebrow">Agencia de Viajes Oeste</p>
        <h1>Portal de acceso</h1>
        <p className="subtitle">
          Renderizado desde el servidor con Next.js, autenticación segura y gestión de solicitudes.
        </p>
        <nav className="nav-tabs" aria-label="Secciones del portal">
          {tabs.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link key={tab.href} href={tab.href} className={`tab ${active ? 'active' : ''}`}>
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

export default Shell
