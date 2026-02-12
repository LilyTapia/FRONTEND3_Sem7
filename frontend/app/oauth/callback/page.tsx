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

type OAuthStatus = 'processing' | 'done' | 'error'

function OAuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<OAuthStatus>('processing')
  const [message, setMessage] = useState('Procesando autenticación...')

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
      setMessage('Autenticación completada. Redirigiendo...')
      setTimeout(() => router.replace('/protected'), 900)
    } else {
      setStatus('error')
      setMessage('No se recibió token de autenticación.')
    }
  }, [router, searchParams])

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
      <h2>Autenticación externa</h2>
      <p className="subtitle">{message}</p>
    </section>
  )
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <section className="card narrow oauth-processing">
          <h2>Autenticación externa</h2>
          <p className="subtitle">Procesando autenticación...</p>
        </section>
      }
    >
      <OAuthCallbackContent />
    </Suspense>
  )
}
