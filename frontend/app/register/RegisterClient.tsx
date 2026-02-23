"use client"

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { registerUser, type ApiError } from '../../services/authService'
import { setPendingEmail } from '../../utils/auth'
import { useTranslation } from '../../i18n/useAppTranslation'

type RegisterFormValues = {
  firstName: string
  lastName: string
  email: string
  password: string
  role: 'agente' | 'cliente'
}

const registerFieldMap: Record<string, keyof RegisterFormValues> = {
  firstName: 'firstName',
  lastName: 'lastName',
  email: 'email',
  password: 'password',
  role: 'role',
}

export default function RegisterPage() {
  const { t, i18n } = useTranslation()
  const router = useRouter()

  const schema: yup.ObjectSchema<RegisterFormValues> = useMemo(
    () =>
      yup
        .object({
          firstName: yup
            .string()
            .trim()
            .required(t('register.validation.firstNameRequired'))
            .min(2, t('register.validation.firstNameMin')),
          lastName: yup
            .string()
            .trim()
            .required(t('register.validation.lastNameRequired'))
            .min(2, t('register.validation.lastNameMin')),
          email: yup
            .string()
            .trim()
            .required(t('register.validation.emailRequired'))
            .email(t('register.validation.emailInvalid')),
          password: yup
            .string()
            .trim()
            .required(t('register.validation.passwordRequired'))
            .min(8, t('register.validation.passwordMin'))
            .matches(/[A-Z]/, t('register.validation.passwordUpper'))
            .matches(/[a-z]/, t('register.validation.passwordLower'))
            .matches(/[0-9]/, t('register.validation.passwordNumber'))
            .matches(/[^A-Za-z0-9]/, t('register.validation.passwordSpecial')),
          role: yup
            .mixed<'agente' | 'cliente'>()
            .oneOf(['agente', 'cliente'])
            .required(t('register.validation.roleRequired')),
        })
        .required(),
    [i18n.language, t],
  )

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      role: 'cliente',
    },
  })

  const password = watch('password') || ''
  const selectedRole = watch('role') || 'cliente'
  const strengthRules = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/]
  const strengthScore =
    strengthRules.filter((rule) => rule.test(password)).length +
    (password.length >= 12 ? 1 : 0)

  const strengthLabel =
    strengthScore <= 2
      ? t('register.meter.weak')
      : strengthScore === 3
        ? t('register.meter.medium')
        : t('register.meter.strong')

  const strengthClass =
    strengthScore <= 2
      ? 'debil'
      : strengthScore === 3
        ? 'media'
        : 'fuerte'

  return (
    <section className="card register-card">
      <h2>{t('register.title')}</h2>
      <p className="subtitle">{t('register.subtitle')}</p>
      <form
        className="form"
        onSubmit={handleSubmit(async (values) => {
          try {
            clearErrors()
            await registerUser(
              values.email.trim().toLowerCase(),
              values.password.trim(),
              values.firstName.trim(),
              values.lastName.trim(),
              values.role,
            )
            setPendingEmail(values.email.trim())
            router.push('/login')
          } catch (error) {
            const apiError = error as ApiError
            const fieldErrors = Array.isArray(apiError.fieldErrors)
              ? apiError.fieldErrors
              : []

            if (fieldErrors.length) {
              const rootMessages: string[] = []

              for (const fieldError of fieldErrors) {
                const fieldKey = registerFieldMap[fieldError.field]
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
                : t('register.defaultError')
            setError('root.server', {
              type: 'server',
              message,
            })
          }
        })}
      >
        <div className="two-cols">
          <label className={`input-group ${errors.firstName ? 'has-error' : ''}`}>
            {t('register.firstNameLabel')}
            <input
              type="text"
              {...register('firstName')}
              placeholder={t('register.firstNamePlaceholder')}
              autoComplete="given-name"
            />
            {errors.firstName && <p className="alert error">{errors.firstName.message}</p>}
          </label>
          <label className={`input-group ${errors.lastName ? 'has-error' : ''}`}>
            {t('register.lastNameLabel')}
            <input
              type="text"
              {...register('lastName')}
              placeholder={t('register.lastNamePlaceholder')}
              autoComplete="family-name"
            />
            {errors.lastName && <p className="alert error">{errors.lastName.message}</p>}
          </label>
        </div>
        <label className={`input-group ${errors.email ? 'has-error' : ''}`}>
          {t('register.emailLabel')}
          <input
            type="email"
            {...register('email')}
            placeholder={t('register.emailPlaceholder')}
            autoComplete="email"
          />
          {errors.email && <p className="alert error">{errors.email.message}</p>}
        </label>
        <div className={`input-group ${errors.role ? 'has-error' : ''}`}>
          <span>{t('register.roleLabel')}</span>
          <div className="role-switch" role="radiogroup" aria-label={t('register.roleLabel')}>
            <label className={`role-option ${selectedRole === 'cliente' ? 'active' : ''}`}>
              <input type="radio" value="cliente" {...register('role')} />
              <span>{t('register.roleClient')}</span>
            </label>
            <label className={`role-option ${selectedRole === 'agente' ? 'active' : ''}`}>
              <input type="radio" value="agente" {...register('role')} />
              <span>{t('register.roleAgent')}</span>
            </label>
          </div>
          {errors.role && <p className="alert error">{errors.role.message}</p>}
        </div>
        <label className={`input-group ${errors.password ? 'has-error' : ''}`}>
          {t('register.passwordLabel')}
          <input
            type="password"
            {...register('password')}
            placeholder={t('register.passwordPlaceholder')}
            autoComplete="new-password"
          />
          {errors.password && <p className="alert error">{errors.password.message}</p>}
        </label>

        <div className="password-meter">
          <div className="meter-header">
            <span>{t('register.meter.title')}</span>
            <span className={`strength ${strengthClass}`}>
              {strengthLabel}
            </span>
          </div>
          <div className="meter-bar">
            <span className={`meter-fill score-${Math.min(strengthScore, 5)}`} />
          </div>
          <div className="meter-rules">
            {[
              { ok: password.length >= 8, label: t('register.meter.rules.chars') },
              { ok: /[A-Z]/.test(password), label: t('register.meter.rules.upper') },
              { ok: /[a-z]/.test(password), label: t('register.meter.rules.lower') },
              { ok: /[0-9]/.test(password), label: t('register.meter.rules.number') },
              { ok: /[^A-Za-z0-9]/.test(password), label: t('register.meter.rules.special') },
            ].map((rule) => (
              <span key={rule.label} className={`rule ${rule.ok ? 'ok' : ''}`}>
                <span className="dot" />
                {rule.label}
              </span>
            ))}
          </div>
        </div>

        {errors.root?.server && <p className="alert error">{errors.root.server.message}</p>}

        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('register.submitting') : t('register.submit')}
        </button>
      </form>
      <div className="helper">
        <p>
          {t('register.haveAccount')} <a href="/login">{t('register.goLogin')}</a>
        </p>
      </div>
    </section>
  )
}
