"use client"

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { registerUser } from '../../services/authService'
import { setPendingEmail } from '../../utils/auth'

type RegisterFormValues = {
  firstName: string
  lastName: string
  email: string
  password: string
  role: 'agente' | 'cliente'
}

const schema: yup.ObjectSchema<RegisterFormValues> = yup
  .object({
    firstName: yup
      .string()
      .trim()
      .required('Ingresa tu nombre.')
      .min(2, 'Debe tener al menos 2 caracteres.'),
    lastName: yup
      .string()
      .trim()
      .required('Ingresa tu apellido.')
      .min(2, 'Debe tener al menos 2 caracteres.'),
    email: yup
      .string()
      .trim()
      .required('Ingresa tu correo electrónico.')
      .email('Ingresa un correo válido.'),
    password: yup
      .string()
      .trim()
      .required('Ingresa tu contraseña.')
      .min(8, 'Debe tener al menos 8 caracteres.')
      .matches(/[A-Z]/, 'Incluye una mayúscula.')
      .matches(/[a-z]/, 'Incluye una minúscula.')
      .matches(/[0-9]/, 'Incluye un número.')
      .matches(/[^A-Za-z0-9]/, 'Incluye un caracter especial.'),
    role: yup
      .mixed<'agente' | 'cliente'>()
      .oneOf(['agente', 'cliente'])
      .required('Selecciona tu tipo de usuario.'),
  })
  .required()

export default function RegisterPage() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    setError,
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

  return (
    <section className="card register-card">
      <h2>Crear cuenta</h2>
      <p className="subtitle">
        Registro renderizado en servidor con Next.js, listo para iniciar sesión seguro.
      </p>
      <form
        className="form"
        onSubmit={handleSubmit(async (values) => {
          try {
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
            const message =
              error instanceof Error
                ? error.message
                : 'No se pudo registrar el usuario.'
            setError('root.server', {
              type: 'server',
              message,
            })
          }
        })}
      >
        <div className="two-cols">
          <label className={`input-group ${errors.firstName ? 'has-error' : ''}`}>
            Nombre
            <input
              type="text"
              {...register('firstName')}
              placeholder="Nombre"
              autoComplete="given-name"
            />
            {errors.firstName && <p className="alert error">{errors.firstName.message}</p>}
          </label>
          <label className={`input-group ${errors.lastName ? 'has-error' : ''}`}>
            Apellido
            <input
              type="text"
              {...register('lastName')}
              placeholder="Apellido"
              autoComplete="family-name"
            />
            {errors.lastName && <p className="alert error">{errors.lastName.message}</p>}
          </label>
        </div>
        <label className={`input-group ${errors.email ? 'has-error' : ''}`}>
          Correo electrónico
          <input
            type="email"
            {...register('email')}
            placeholder="correo@empresa.com"
            autoComplete="email"
          />
          {errors.email && <p className="alert error">{errors.email.message}</p>}
        </label>
        <div className={`input-group ${errors.role ? 'has-error' : ''}`}>
          <span>Tipo de usuario</span>
          <div className="role-switch" role="radiogroup" aria-label="Tipo de usuario">
            <label className={`role-option ${selectedRole === 'cliente' ? 'active' : ''}`}>
              <input type="radio" value="cliente" {...register('role')} />
              <span>Cliente</span>
            </label>
            <label className={`role-option ${selectedRole === 'agente' ? 'active' : ''}`}>
              <input type="radio" value="agente" {...register('role')} />
              <span>Agente</span>
            </label>
          </div>
          {errors.role && <p className="alert error">{errors.role.message}</p>}
        </div>
        <label className={`input-group ${errors.password ? 'has-error' : ''}`}>
          Contraseña
          <input
            type="password"
            {...register('password')}
            placeholder="Contraseña segura"
            autoComplete="new-password"
          />
          {errors.password && <p className="alert error">{errors.password.message}</p>}
        </label>

        <div className="password-meter">
          <div className="meter-header">
            <span>Fortaleza</span>
            <span
              className={`strength ${
                ['debil', 'media', 'fuerte'][Math.min(strengthScore, 3) - 1] ||
                'debil'
              }`}
            >
              {strengthScore <= 2 ? 'Débil' : strengthScore === 3 ? 'Media' : 'Fuerte'}
            </span>
          </div>
          <div className="meter-bar">
            <span className={`meter-fill score-${Math.min(strengthScore, 5)}`} />
          </div>
          <div className="meter-rules">
            {[
              { ok: password.length >= 8, label: '8+ caracteres' },
              { ok: /[A-Z]/.test(password), label: 'Mayúscula' },
              { ok: /[a-z]/.test(password), label: 'Minúscula' },
              { ok: /[0-9]/.test(password), label: 'Número' },
              { ok: /[^A-Za-z0-9]/.test(password), label: 'Especial' },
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
          {isSubmitting ? 'Creando...' : 'Crear cuenta'}
        </button>
      </form>
      <div className="helper">
        <p>
          ¿Ya tienes cuenta? <a href="/login">Inicia sesión</a>
        </p>
      </div>
    </section>
  )
}
