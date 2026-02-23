"use client"

import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from '../i18n/useAppTranslation'
import {
  LANGUAGE_STORAGE_KEY,
  getPreferredClientLanguage,
} from '../i18n/config'

const tabs = [
  { href: '/login', labelKey: 'app.tabs.login' },
  { href: '/register', labelKey: 'app.tabs.register' },
  { href: '/protected', labelKey: 'app.tabs.protected' },
  { href: '/solicitudes', labelKey: 'app.tabs.requests' },
]

type ShellProps = {
  children: ReactNode
}

function Shell({ children }: ShellProps) {
  const pathname = usePathname()
  const { t, i18n } = useTranslation()
  const hasSyncedInitialLanguage = useRef(false)

  useEffect(() => {
    if (hasSyncedInitialLanguage.current) return
    hasSyncedInitialLanguage.current = true

    const preferred = getPreferredClientLanguage()
    const current = i18n.resolvedLanguage || i18n.language
    const normalizedCurrent = current.startsWith('en') ? 'en' : 'es'

    if (preferred !== normalizedCurrent) {
      void i18n.changeLanguage(preferred)
    }
  }, [i18n])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const resolved = i18n.language.startsWith('en') ? 'en' : 'es'
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, resolved)
    document.documentElement.lang = resolved
  }, [i18n.language])

  const handleLanguage = (language: 'es' | 'en') => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    }
    const current = i18n.resolvedLanguage || i18n.language
    const normalizedCurrent = current.startsWith('en') ? 'en' : 'es'
    if (normalizedCurrent === language) return
    void i18n.changeLanguage(language)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <p className="eyebrow">{t('app.agencyName')}</p>
          <div className="language-switch" role="group" aria-label={t('app.language')}>
            <span>{t('app.language')}</span>
            <button
              type="button"
              className={`lang-btn ${i18n.language.startsWith('es') ? 'active' : ''}`}
              onClick={() => handleLanguage('es')}
            >
              {t('app.spanish')}
            </button>
            <button
              type="button"
              className={`lang-btn ${i18n.language.startsWith('en') ? 'active' : ''}`}
              onClick={() => handleLanguage('en')}
            >
              {t('app.english')}
            </button>
          </div>
        </div>
        <h1>{t('app.portalTitle')}</h1>
        <p className="subtitle">{t('app.portalSubtitle')}</p>
        <nav className="nav-tabs" aria-label={t('app.portalSectionsAria')}>
          {tabs.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link key={tab.href} href={tab.href} className={`tab ${active ? 'active' : ''}`}>
                {t(tab.labelKey)}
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
