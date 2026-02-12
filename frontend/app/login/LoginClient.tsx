"use client"

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { loginUser, API_BASE_URL } from '../../services/authService'
import {
  clearPendingEmail,
  getPendingEmail,
  setToken,
  setUserEmail,
  setUserName,
  setUserRole,
  setAuthProvider,
  clearAvatar,
} from '../../utils/auth'

type LoginFormValues = {
  email: string
  password: string
}

const schema: yup.ObjectSchema<LoginFormValues> = yup
  .object({
    email: yup
      .string()
      .trim()
      .required('Ingresa tu correo electrónico.')
      .email('Ingresa un correo válido.'),
    password: yup
      .string()
      .trim()
      .required('Ingresa tu contraseña.')
      .min(6, 'La contraseña debe tener al menos 6 caracteres.'),
  })
  .required()

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  const pendingEmail = getPendingEmail()
  const registeredEmail = searchParams?.get('registeredEmail')
  const infoMessage = pendingEmail
    ? `Cuenta creada para ${pendingEmail}. Ya puedes iniciar sesión.`
    : registeredEmail
      ? `Cuenta creada para ${registeredEmail}.`
      : ''

  useEffect(() => {
    if (pendingEmail) clearPendingEmail()
  }, [pendingEmail])

  const handleGitHubLogin = (): void => {
    window.location.href = `${API_BASE_URL}/oauth/github/start`
  }

  return (
    <section className="card narrow login-card">
      <h2>Inicio de sesión</h2>
      <p className="subtitle">
        Renderizado desde el servidor con Next.js. Ingresa tu correo y contraseña.
      </p>
      {infoMessage && <div className="info-pill">{infoMessage}</div>}
      <form
        className="form"
        onSubmit={handleSubmit(async (values) => {
          try {
            const data = await loginUser(
              values.email.trim().toLowerCase(),
              values.password.trim(),
            )
            const sessionToken = data?.token
            if (sessionToken) setToken(sessionToken)
            setUserEmail(data?.user?.email || values.email.trim())
            const fullName =
              data?.user?.fullName ||
              [data?.user?.firstName, data?.user?.lastName]
                .filter(Boolean)
                .join(' ') ||
              ''
            if (fullName) setUserName(fullName)
            setUserRole(data?.user?.role || 'cliente')
            setAuthProvider('local')
            clearAvatar()
            router.replace('/protected')
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : 'No se pudo iniciar sesión.'
            setError('root.server', {
              type: 'server',
              message,
            })
          }
        })}
      >
        <label className={`input-group ${errors.email ? 'has-error' : ''}`}>
          Correo electrónico
          <input
            type="email"
            {...register('email')}
            placeholder="correo@empresa.com"
            autoComplete="email"
            required
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="alert error">{errors.email.message}</p>}
        </label>
        <label className={`input-group ${errors.password ? 'has-error' : ''}`}>
          Contraseña
          <input
            type="password"
            {...register('password')}
            placeholder="Contraseña segura"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && <p className="alert error">{errors.password.message}</p>}
        </label>
        {errors.root?.server && <p className="alert error">{errors.root.server.message}</p>}
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Iniciando...' : 'Iniciar sesión'}
        </button>
        <button
          type="button"
          className="provider-btn github"
          onClick={handleGitHubLogin}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 16 16"
            className="icon"
          >
            <path
              fill="currentColor"
              d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
            />
          </svg>
          Iniciar sesión con GitHub
        </button>
      </form>
      <div className="helper">
        <p>
          ¿No tienes cuenta? <a href="/register">Crear cuenta</a>
        </p>
        <p className="hint">El token de autenticación se guarda en tu navegador.</p>
      </div>
    </section>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <section className="card narrow login-card">
          <h2>Inicio de sesión</h2>
          <p className="subtitle">Cargando formulario...</p>
        </section>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
