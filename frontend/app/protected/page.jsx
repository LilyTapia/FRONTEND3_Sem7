"use client"

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  clearPendingEmail,
  clearToken,
  clearAuthProvider,
  clearUserEmail,
  clearUserName,
  clearAvatar,
  getToken,
  getUserEmail,
  getUserName,
  getAuthProvider,
  getAvatar,
} from '../../utils/auth.js'
import { logoutUser } from '../../services/authService.js'

export default function ProtectedPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [provider, setProvider] = useState('local')
  const [avatar, setAvatarUrl] = useState('')
  const token = getToken()
  const shortToken = token ? `${token.slice(0, 6)}...${token.slice(-4)}` : 'Sesión activa'

  useEffect(() => {
    if (!token) {
      router.replace('/login')
      return
    }
    setEmail(getUserEmail())
    setName(getUserName())
    setProvider(getAuthProvider())
    setAvatarUrl(getAvatar())
    setMounted(true)
  }, [router, token])

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch (error) {
      console.error('Error al cerrar sesión en el servidor', error)
    }
    clearToken()
    clearUserEmail()
    clearUserName()
    clearAuthProvider()
    clearAvatar()
    clearPendingEmail()
    router.replace('/login')
  }

  if (!mounted) return null

  return (
    <section className="card dashboard">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Panel de control</p>
          <h2>Dashboard</h2>
          <p className="subtitle">
            {name || email ? `Bienvenido, ${name || email}. ` : 'Bienvenido. '}
            Renderizado con Next.js y token activo en el navegador.
          </p>
        </div>
        <button className="secondary danger" type="button" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>
      <div className="dashboard-grid">
        <article className="stat-card blue">
          <p className="stat-title">Correo electrónico</p>
          <p className="stat-value">{email || 'No disponible'}</p>
        </article>
        <article className="stat-card green">
          <p className="stat-title">Sesión token</p>
          <p className="stat-value">{shortToken}</p>
        </article>
        <article className="stat-card purple">
          <p className="stat-title">Estado de cuenta</p>
          <p className="stat-value">active</p>
        </article>
        <article className="stat-card dark">
          <p className="stat-title">Proveedor</p>
          <p className="stat-value">
            {provider === 'github' ? 'GitHub' : 'Autenticación local'}
          </p>
          {avatar && (
            <Image
              className="avatar"
              src={avatar}
              alt="Avatar"
              width={48}
              height={48}
              priority={false}
            />
          )}
        </article>
      </div>
      <div className="card-banner">
        <p className="banner-title">Sesión segura activa</p>
        <p className="banner-text">
          Renderizado desde Next.js con autenticación local y externa.
        </p>
      </div>
    </section>
  )
}
