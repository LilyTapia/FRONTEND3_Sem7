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
  clearUserRole,
  clearAvatar,
  getToken,
  getUserEmail,
  getUserName,
  getUserRole,
  getAuthProvider,
  getAvatar,
} from '../../utils/auth'
import { logoutUser } from '../../services/authService'
import { useTranslation } from '../../i18n/useAppTranslation'

type ProtectedClientProps = {
  initialEmail: string
  initialName: string
  initialRole: 'agente' | 'cliente'
  initialProvider: string
  initialAvatar: string
}

export default function ProtectedClient({
  initialEmail,
  initialName,
  initialRole,
  initialProvider,
  initialAvatar,
}: ProtectedClientProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [email, setEmail] = useState(initialEmail)
  const [name, setName] = useState(initialName)
  const [role, setRole] = useState<'agente' | 'cliente'>(initialRole)
  const [provider, setProvider] = useState(initialProvider)
  const [avatar, setAvatarUrl] = useState(initialAvatar)
  const token = getToken()
  const shortToken = token
    ? `${token.slice(0, 6)}...${token.slice(-4)}`
    : t('protected.activeSession')

  useEffect(() => {
    setEmail(getUserEmail() ?? initialEmail)
    setName(getUserName() ?? initialName)
    setRole((getUserRole() as 'agente' | 'cliente') || initialRole)
    setProvider(getAuthProvider() || initialProvider)
    setAvatarUrl(getAvatar() ?? initialAvatar)
    setMounted(true)
  }, [initialAvatar, initialEmail, initialName, initialProvider, initialRole])

  const handleLogout = async (): Promise<void> => {
    try {
      await logoutUser()
    } catch (error) {
      console.error(t('protected.logoutServerError'), error)
    }
    clearToken()
    clearUserEmail()
    clearUserName()
    clearUserRole()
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
          <p className="eyebrow">{t('protected.eyebrow')}</p>
          <h2>{t('protected.title')}</h2>
          <p className="subtitle">
            {name || email
              ? t('protected.welcomeWithName', { name: name || email })
              : t('protected.welcomeNoName')}{' '}
            {t('protected.subtitleTail')}
          </p>
        </div>
        <button className="secondary danger" type="button" onClick={handleLogout}>
          {t('protected.logout')}
        </button>
      </div>
      <div className="dashboard-grid">
        <article className="stat-card blue">
          <p className="stat-title">{t('protected.email')}</p>
          <p className="stat-value">{email || t('protected.notAvailable')}</p>
        </article>
        <article className="stat-card green">
          <p className="stat-title">{t('protected.token')}</p>
          <p className="stat-value">{shortToken}</p>
        </article>
        <article className="stat-card purple">
          <p className="stat-title">{t('protected.profile')}</p>
          <p className="stat-value">
            {role === 'agente' ? t('common.role.agent') : t('common.role.client')}
          </p>
        </article>
        <article className="stat-card dark">
          <p className="stat-title">{t('protected.provider')}</p>
          <p className="stat-value">
            {provider === 'github'
              ? t('protected.providerGithub')
              : t('protected.providerLocal')}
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
        <p className="banner-title">{t('protected.bannerTitle')}</p>
        <p className="banner-text">{t('protected.bannerText')}</p>
      </div>
    </section>
  )
}
