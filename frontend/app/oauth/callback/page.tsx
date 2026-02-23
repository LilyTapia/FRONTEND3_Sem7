"use client"

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  setToken,
  setUserEmail,
  setUserName,
  setUserRole,
  setAuthProvider,
  setAvatar,
} from '../../../utils/auth'
import { useTranslation } from '../../../i18n/useAppTranslation'

type OAuthStatus = 'processing' | 'done' | 'error'

function OAuthCallbackContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<OAuthStatus>('processing')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setMessage(t('oauth.processing'))
  }, [t])

  useEffect(() => {
    const token = searchParams.get('token')
    const email = searchParams.get('email')
    const name = searchParams.get('name')
    const provider = searchParams.get('provider')
    const role = searchParams.get('role')
    const avatar = searchParams.get('avatar')
    const error = searchParams.get('error')

    if (error) {
      setStatus('error')
      setMessage(error)
      return
    }

    if (token) {
      setToken(token)
      if (email) setUserEmail(email)
      if (name) setUserName(name)
      setUserRole(role || 'cliente')
      if (avatar) setAvatar(avatar)
      setAuthProvider(provider || 'github')
      setStatus('done')
      setMessage(t('oauth.doneRedirect'))
      setTimeout(() => router.replace('/protected'), 900)
    } else {
      setStatus('error')
      setMessage(t('oauth.noToken'))
    }
  }, [router, searchParams, t])

  return (
    <section className="card narrow oauth-processing">
      <div
        className={`oauth-icon ${
          status === 'error' ? 'error' : status === 'done' ? 'done' : ''
        }`}
      >
        {status === 'processing' && '...'}
        {status === 'done' && '✔'}
        {status === 'error' && '!'}
      </div>
      <h2>{t('oauth.title')}</h2>
      <p className="subtitle">{message}</p>
    </section>
  )
}

export default function OAuthCallbackPage() {
  const { t } = useTranslation()

  return (
    <Suspense
      fallback={
        <section className="card narrow oauth-processing">
          <h2>{t('oauth.title')}</h2>
          <p className="subtitle">{t('oauth.processing')}</p>
        </section>
      }
    >
      <OAuthCallbackContent />
    </Suspense>
  )
}
