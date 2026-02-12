import type { FormEventHandler } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import type { TravelFormValues } from './types'
import { statusOptions, suggestedClientNames, tripTypes } from './types'

type TravelRequestFormProps = {
  register: UseFormRegister<TravelFormValues>
  errors: FieldErrors<TravelFormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  isSubmitting: boolean
  successMessage: string
  serverMessage: string
}

export default function TravelRequestForm({
  register,
  errors,
  onSubmit,
  isSubmitting,
  successMessage,
  serverMessage,
}: TravelRequestFormProps) {
  return (
    <div className="card register-card">
      <p className="eyebrow">Solicitudes de viaje</p>
      <h2>Registrar nueva solicitud</h2>
      <p className="subtitle">
        Este formulario es exclusivo para agentes. El ID de solicitud se genera automáticamente.
      </p>

      {successMessage && <div className="info-pill success">{successMessage}</div>}
      {serverMessage && <div className="alert error">{serverMessage}</div>}

      <form className="form travel-form" onSubmit={onSubmit}>
        <div className="two-cols">
          <label className={`input-group ${errors.clientName ? 'has-error' : ''}`}>
            Nombre del cliente
            <input
              type="search"
              list="client-name-options"
              {...register('clientName')}
              placeholder="Ej: Esteban Castro Paredes"
              autoComplete="name"
            />
            <datalist id="client-name-options">
              {suggestedClientNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {errors.clientName && (
              <p className="alert error">{errors.clientName.message}</p>
            )}
          </label>

          <label className={`input-group ${errors.clientEmail ? 'has-error' : ''}`}>
            Correo del cliente
            <input
              type="email"
              {...register('clientEmail')}
              placeholder="cliente@empresa.com"
              autoComplete="email"
            />
            {errors.clientEmail && (
              <p className="alert error">{errors.clientEmail.message}</p>
            )}
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.clientId ? 'has-error' : ''}`}>
            RUT cliente
            <input
              type="text"
              {...register('clientId')}
              placeholder="Ej: 12.345.678-5"
              autoComplete="off"
            />
            {errors.clientId && <p className="alert error">{errors.clientId.message}</p>}
          </label>

          <label className={`input-group ${errors.tripType ? 'has-error' : ''}`}>
            Tipo de viaje
            <select {...register('tripType')}>
              {tripTypes.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.origin ? 'has-error' : ''}`}>
            Origen
            <input type="text" {...register('origin')} placeholder="Ciudad, País" />
            {errors.origin && <p className="alert error">{errors.origin.message}</p>}
          </label>

          <label className={`input-group ${errors.destination ? 'has-error' : ''}`}>
            Destino
            <input type="text" {...register('destination')} placeholder="Ciudad, País" />
            {errors.destination && (
              <p className="alert error">{errors.destination.message}</p>
            )}
          </label>
        </div>

        <div className="two-cols">
          <label className={`input-group ${errors.departureAt ? 'has-error' : ''}`}>
            Fecha y hora de salida
            <input type="datetime-local" {...register('departureAt')} />
            {errors.departureAt && (
              <p className="alert error">{errors.departureAt.message}</p>
            )}
          </label>

          <label className={`input-group ${errors.returnAt ? 'has-error' : ''}`}>
            Fecha y hora de regreso
            <input type="datetime-local" {...register('returnAt')} />
            {errors.returnAt && <p className="alert error">{errors.returnAt.message}</p>}
          </label>
        </div>

        <label className="input-group">
          Notas (opcional)
          <textarea
            rows={3}
            {...register('notes')}
            placeholder="Comentarios adicionales o requerimientos especiales"
          />
          {errors.notes && <p className="alert error">{errors.notes.message}</p>}
        </label>

        <div className="status-group">
          <p>Estado de la solicitud</p>
          <div className="chip-row">
            {statusOptions.map((option) => (
              <label key={option.value} className="chip">
                <input
                  type="radio"
                  value={option.value}
                  {...register('status')}
                  defaultChecked={option.value === 'pendiente'}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Registrar solicitud'}
        </button>
      </form>
    </div>
  )
}
