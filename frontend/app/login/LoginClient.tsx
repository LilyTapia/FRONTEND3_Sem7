"use client"

import { Suspense, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { loginUser, API_BASE_URL, type ApiError } from '../../services/authService'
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
import { useTranslation } from '../../i18n/useAppTranslation'

type LoginFormValues = {
  email: string
  password: string
}

const loginFieldMap: Record<string, keyof LoginFormValues> = {
  email: 'email',
  password: 'password',
}

function LoginContent() {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()

  const schema: yup.ObjectSchema<LoginFormValues> = useMemo(
    () =>
      yup
        .object({
          email: yup
            .string()
            .trim()
            .required(t('login.validation.emailRequired'))
            .email(t('login.validation.emailInvalid')),
          password: yup
            .string()
            .trim()
            .required(t('login.validation.passwordRequired'))
            .min(6, t('login.validation.passwordMin')),
        })
        .required(),
    [i18n.language, t],
  )

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  const pendingEmail = getPendingEmail()
  const registeredEmail = searchParams?.get('registeredEmail')
  const infoMessage = pendingEmail
    ? t('login.infoCreatedFor', { email: pendingEmail })
    : registeredEmail
      ? t('login.infoRegisteredFor', { email: registeredEmail })
      : ''

  useEffect(() => {
    if (pendingEmail) clearPendingEmail()
  }, [pendingEmail])

  const handleGitHubLogin = (): void => {
    window.location.href = `${API_BASE_URL}/oauth/github/start`
  }

  return (
    <section className="card narrow login-card">
      <h2>{t('login.title')}</h2>
      <p className="subtitle">{t('login.subtitle')}</p>
      {infoMessage && <div className="info-pill">{infoMessage}</div>}
      <form
        className="form"
        onSubmit={handleSubmit(async (values) => {
          try {
            clearErrors()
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
            const apiError = error as ApiError
            const fieldErrors = Array.isArray(apiError.fieldErrors)
              ? apiError.fieldErrors
              : []

            if (fieldErrors.length) {
              const rootMessages: string[] = []

              for (const fieldError of fieldErrors) {
                const fieldKey = loginFieldMap[fieldError.field]
                if (fieldKey) {
                  setError(fieldKey, {
                    type: 'server',
                    message: fieldError.message,
                  })
                } else {
                  rootMessages.push(fieldError.message)
                }
              }

              if (rootMessages.length) {
                setError('root.server', {
                  type: 'server',
                  message: rootMessages.join(' '),
                })
              }
              return
            }

            const message =
              error instanceof Error
                ? error.message
                : t('login.defaultError')
            setError('root.server', {
              type: 'server',
              message,
            })
          }
        })}
      >
        <label className={`input-group ${errors.email ? 'has-error' : ''}`}>
          {t('login.emailLabel')}
          <input
            type="email"
            {...register('email')}
            placeholder={t('login.emailPlaceholder')}
            autoComplete="email"
            required
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="alert error">{errors.email.message}</p>}
        </label>
        <label className={`input-group ${errors.password ? 'has-error' : ''}`}>
          {t('login.passwordLabel')}
          <input
            type="password"
            {...register('password')}
            placeholder={t('login.passwordPlaceholder')}
            autoComplete="current-password"
            required
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && <p className="alert error">{errors.password.message}</p>}
        </label>
        {errors.root?.server && <p className="alert error">{errors.root.server.message}</p>}
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('login.submitting') : t('login.submit')}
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
          {t('login.github')}
        </button>
      </form>
      <div className="helper">
        <p>
          {t('login.noAccount')} <a href="/register">{t('login.createAccount')}</a>
        </p>
        <p className="hint">{t('login.tokenHint')}</p>
      </div>
    </section>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()

  return (
    <Suspense
      fallback={
        <section className="card narrow login-card">
          <h2>{t('login.title')}</h2>
          <p className="subtitle">{t('login.loadingForm')}</p>
        </section>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
