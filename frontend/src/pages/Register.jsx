import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { registerUser } from '../services/authService.js'
import { setPendingEmail } from '../utils/auth.js'

const schema = yup.object({
  firstName: yup
    .string()
    .trim()
    .required('Ingresa tu nombre.')
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(50, 'El nombre es demasiado largo.'),
  lastName: yup
    .string()
    .trim()
    .required('Ingresa tu apellido.')
    .min(2, 'El apellido debe tener al menos 2 caracteres.')
    .max(50, 'El apellido es demasiado largo.'),
  email: yup
    .string()
    .trim()
    .required('Ingresa tu correo electrónico.')
    .email('Ingresa un correo válido.'),
  password: yup
    .string()
    .trim()
    .required('Ingresa una contraseña.')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
      'Debe tener 8+ caracteres con mayúsculas, minúsculas, número y símbolo.',
    ),
  confirmPassword: yup
    .string()
    .trim()
    .required('Repite tu contraseña.')
    .oneOf([yup.ref('password')], 'Las contraseñas deben coincidir.'),
})

function Register() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    // Yup maneja la validación declarativa del formulario
    resolver: yupResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  const passwordValue = useWatch({
    control,
    name: 'password',
    defaultValue: '',
  })
  const passwordRules = [
    {
      id: 'length',
      label: '8+ caracteres',
      valid: passwordValue.length >= 8,
    },
    {
      id: 'upper',
      label: 'Una mayúscula',
      valid: /[A-Z]/.test(passwordValue),
    },
    {
      id: 'lower',
      label: 'Una minúscula',
      valid: /[a-z]/.test(passwordValue),
    },
    {
      id: 'number',
      label: 'Un número',
      valid: /\d/.test(passwordValue),
    },
    {
      id: 'symbol',
      label: 'Un símbolo',
      valid: /[^A-Za-z0-9]/.test(passwordValue),
    },
  ]
  const passwordScore = passwordRules.filter((rule) => rule.valid).length
  const passwordStrength =
    passwordScore >= 4 ? 'fuerte' : passwordScore >= 2 ? 'media' : 'debil'
  const passwordStrengthLabel =
    passwordStrength === 'fuerte'
      ? 'Fuerte'
      : passwordStrength === 'media'
        ? 'Media'
        : 'Débil'

  return (
    <section className="card narrow register-card">
      <h2>Crear cuenta</h2>
      <p className="subtitle">
        Registra tus datos para recibir acceso al panel de la agencia.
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
            )
            setPendingEmail(values.email.trim().toLowerCase())
            navigate('/login', {
              replace: true,
              state: { registeredEmail: values.email.trim().toLowerCase() },
            })
          } catch (err) {
            setError('root.server', {
              type: 'server',
              message: err?.message || 'No se pudo registrar al usuario.',
            })
          }
        })}
      >
        <label className={`input-group ${errors.firstName ? 'has-error' : ''}`}>
          Nombre
          <input
            type="text"
            {...register('firstName')}
            placeholder="Tu nombre"
            autoComplete="given-name"
            required
            aria-invalid={Boolean(errors.firstName)}
          />
          {errors.firstName && (
            <p className="alert error">{errors.firstName.message}</p>
          )}
        </label>
        <label className={`input-group ${errors.lastName ? 'has-error' : ''}`}>
          Apellido
          <input
            type="text"
            {...register('lastName')}
            placeholder="Tu apellido"
            autoComplete="family-name"
            required
            aria-invalid={Boolean(errors.lastName)}
          />
          {errors.lastName && (
            <p className="alert error">{errors.lastName.message}</p>
          )}
        </label>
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
          <div className="label-row">
            <span>Contraseña</span>
            <span className="label-hint">
              8+ con mayúsculas, minúsculas, número y símbolo
            </span>
          </div>
          <input
            type="password"
            {...register('password')}
            placeholder="Crea una contraseña segura"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(errors.password)}
          />
          {errors.password && (
            <p className="alert error">{errors.password.message}</p>
          )}
          <div className="password-meter" aria-live="polite">
            <div className="meter-header">
              <span>Fortaleza: </span>
              <strong className={`strength ${passwordStrength}`}>
                {passwordStrengthLabel}
              </strong>
            </div>
            <div className="meter-bar">
              <span
                className={`meter-fill score-${passwordScore}`}
                aria-hidden="true"
              />
            </div>
            <div className="meter-rules">
              {passwordRules.map((rule) => (
                <span
                  key={rule.id}
                  className={`rule ${rule.valid ? 'ok' : ''}`}
                >
                  <span className="dot" aria-hidden="true" />
                  {rule.label}
                </span>
              ))}
            </div>
          </div>
        </label>
        <label
          className={`input-group ${errors.confirmPassword ? 'has-error' : ''}`}
        >
          Confirmar contraseña
          <input
            type="password"
            {...register('confirmPassword')}
            placeholder="Repite la contraseña"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(errors.confirmPassword)}
          />
          {errors.confirmPassword && (
            <p className="alert error">{errors.confirmPassword.message}</p>
          )}
        </label>
        {errors.root?.server && (
          <p className="alert error">{errors.root.server.message}</p>
        )}
        <button className="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>
      <div className="helper">
        <p>
          ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
        <p className="hint">
          Redirigiremos al login cuando el registro sea exitoso.
        </p>
      </div>
    </section>
  )
}

export default Register
