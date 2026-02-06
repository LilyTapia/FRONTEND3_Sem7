"use client"

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  setToken,
  setUserEmail,
  setUserName,
  setAuthProvider,
  setAvatar,
} from '../../../utils/auth.js'

export default function OAuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState('processing')
  const [message, setMessage] = useState('Procesando autenticación...')

  useEffect(() => {
    const token = searchParams.get('token')
    const email = searchParams.get('email')
    const name = searchParams.get('name')
    const provider = searchParams.get('provider')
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
      <div className={`oauth-icon ${status === 'error' ? 'error' : status === 'done' ? 'done' : ''}`}>
        {status === 'processing' && '...'}
        {status === 'done' && '✔'}
        {status === 'error' && '!'}
      </div>
      <h2>Autenticación externa</h2>
      <p className="subtitle">{message}</p>
    </section>
  )
}
