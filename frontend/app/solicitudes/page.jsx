"use client"

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {
  createTravelRequest,
  getTravelRequests,
} from '../../services/travelService.js'

const statusOptions = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'finalizada', label: 'Finalizada' },
]

const tripTypes = [
  { value: 'negocios', label: 'Negocios' },
  { value: 'turismo', label: 'Turismo' },
  { value: 'otros', label: 'Otros' },
]

const schema = yup.object({
  clientName: yup
    .string()
    .trim()
    .required('Ingresa el nombre del cliente.')
    .min(3, 'El nombre debe tener al menos 3 caracteres.'),
  clientEmail: yup
    .string()
    .trim()
    .required('Ingresa el correo del cliente.')
    .email('Correo no válido.'),
  clientId: yup
    .string()
    .trim()
    .required('Ingresa el DNI o identificación del cliente.')
    .min(5, 'Debe tener al menos 5 caracteres.'),
  origin: yup
    .string()
    .trim()
    .required('Ingresa el origen.')
    .min(2, 'Debe tener al menos 2 caracteres.'),
  destination: yup
    .string()
    .trim()
    .required('Ingresa el destino.')
    .min(2, 'Debe tener al menos 2 caracteres.'),
  tripType: yup
    .string()
    .oneOf(tripTypes.map((t) => t.value))
    .required('Selecciona el tipo de viaje.'),
  departureAt: yup
    .string()
    .required('Selecciona la fecha y hora de salida.')
    .test(
      'is-valid-date',
      'Fecha de salida no válida.',
      (value) => value && !Number.isNaN(new Date(value).getTime()),
    ),
  returnAt: yup
    .string()
    .required('Selecciona la fecha y hora de regreso.')
    .test(
      'is-valid-date',
      'Fecha de regreso no válida.',
      (value) => value && !Number.isNaN(new Date(value).getTime()),
    )
    .test(
      'after-departure',
      'La fecha de regreso debe ser posterior a la de salida.',
      (value, ctx) => {
        const departure = new Date(ctx.parent.departureAt)
        const back = new Date(value)
        return back.getTime() > departure.getTime()
      },
    ),
  status: yup
    .string()
    .oneOf(statusOptions.map((s) => s.value))
    .default('pendiente'),
  notes: yup.string().trim().max(240, 'Máximo 240 caracteres.'),
})

const toIso = (value) => new Date(value).toISOString()

export default function TravelRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState('todos')
  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const defaultDeparture = useMemo(() => {
    const now = new Date()
    now.setHours(now.getHours() + 2)
    return now.toISOString().slice(0, 16)
  }, [])

  const defaultReturn = useMemo(() => {
    const later = new Date()
    later.setHours(later.getHours() + 26)
    return later.toISOString().slice(0, 16)
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientId: '',
      origin: 'Santiago, Chile',
      destination: 'Madrid, España',
      tripType: 'negocios',
      departureAt: defaultDeparture,
      returnAt: defaultReturn,
      status: 'pendiente',
      notes: '',
    },
    mode: 'onBlur',
  })

  const loadRequests = async (status = filterStatus) => {
    setLoading(true)
    setServerError('')
    try {
      const data = await getTravelRequests(status === 'todos' ? undefined : status)
      setRequests(data.items || [])
    } catch (error) {
      setServerError(error.message || 'No se pudieron cargar las solicitudes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const onSubmit = handleSubmit(async (values) => {
    setServerError('')
    setSuccessMessage('')
    try {
      await createTravelRequest({
        ...values,
        departureAt: toIso(values.departureAt),
        returnAt: toIso(values.returnAt),
      })
      setSuccessMessage('Solicitud registrada correctamente.')
      reset({
        clientName: '',
        clientEmail: '',
        clientId: '',
        origin: values.origin,
        destination: values.destination,
        tripType: values.tripType,
        departureAt: defaultDeparture,
        returnAt: defaultReturn,
        status: 'pendiente',
        notes: '',
      })
      loadRequests()
    } catch (error) {
      setError('root.server', { message: error.message || 'No se pudo guardar.' })
    }
  })

  const handleStatusFilter = async (value) => {
    setFilterStatus(value)
    loadRequests(value)
  }

  const statusBadge = (status) => {
    if (status === 'pendiente') return 'badge yellow'
    if (status === 'en_proceso') return 'badge blue'
    return 'badge green'
  }

  return (
    <section className="travel-layout">
      <div className="card register-card">
        <p className="eyebrow">Solicitudes de viaje</p>
        <h2>Registrar nueva solicitud</h2>
        <p className="subtitle">
          Renderizado en Next.js y persistido en el mock backend Express.
        </p>

        {successMessage && <div className="info-pill success">{successMessage}</div>}
        {errors.root?.server && (
          <div className="alert error">{errors.root.server.message}</div>
        )}

        <form className="form travel-form" onSubmit={onSubmit}>
          <div className="two-cols">
            <label className={`input-group ${errors.clientName ? 'has-error' : ''}`}>
              Nombre del cliente
              <input
                type="text"
                {...register('clientName')}
                placeholder="Ej: Esteban Castro Paredes"
                autoComplete="name"
              />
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
              DNI / Identificación
              <input
                type="text"
                {...register('clientId')}
                placeholder="Ej: 16414595-0"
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

            <label
              className={`input-group ${errors.destination ? 'has-error' : ''}`}
            >
              Destino
              <input
                type="text"
                {...register('destination')}
                placeholder="Ciudad, País"
              />
              {errors.destination && (
                <p className="alert error">{errors.destination.message}</p>
              )}
            </label>
          </div>

          <div className="two-cols">
            <label
              className={`input-group ${errors.departureAt ? 'has-error' : ''}`}
            >
              Fecha y hora de salida
              <input type="datetime-local" {...register('departureAt')} />
              {errors.departureAt && (
                <p className="alert error">{errors.departureAt.message}</p>
              )}
            </label>

            <label className={`input-group ${errors.returnAt ? 'has-error' : ''}`}>
              Fecha y hora de regreso
              <input type="datetime-local" {...register('returnAt')} />
              {errors.returnAt && (
                <p className="alert error">{errors.returnAt.message}</p>
              )}
            </label>
          </div>

          <label className="input-group">
            Notas (opcional)
            <textarea
              rows="3"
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

      <div className="card travel-list">
        <div className="dashboard-header">
          <div>
            <p className="eyebrow">Solicitudes registradas</p>
            <h2>Listado y estado</h2>
            <p className="subtitle">
              Filtra por estado y observa el progreso de cada solicitud.
            </p>
          </div>
          <select
            className="status-select"
            value={filterStatus}
            onChange={(e) => handleStatusFilter(e.target.value)}
          >
            <option value="todos">Todos</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {serverError && <div className="alert error">{serverError}</div>}
        {loading ? (
          <p className="muted">Cargando solicitudes...</p>
        ) : requests.length === 0 ? (
          <p className="muted">Aún no hay solicitudes registradas.</p>
        ) : (
          <div className="requests-table" role="table" aria-label="Solicitudes de viaje">
            <div className="table-head" role="row">
              <span role="columnheader">ID</span>
              <span role="columnheader">Cliente</span>
              <span role="columnheader">Ruta</span>
              <span role="columnheader">Fechas</span>
              <span role="columnheader">Tipo</span>
              <span role="columnheader">Estado</span>
            </div>
            {requests.map((item) => (
              <div className="table-row" role="row" key={item.id}>
                <span role="cell" className="mono">
                  {item.id}
                </span>
                <span role="cell">
                  <strong>{item.clientName}</strong>
                  <small>{item.clientEmail}</small>
                  <small>DNI: {item.clientId}</small>
                </span>
                <span role="cell">
                  <small>Origen</small>
                  <strong>{item.origin}</strong>
                  <small>Destino</small>
                  <strong>{item.destination}</strong>
                </span>
                <span role="cell">
                  <small>Salida</small>
                  <strong>{new Date(item.departureAt).toLocaleString()}</strong>
                  <small>Regreso</small>
                  <strong>{new Date(item.returnAt).toLocaleString()}</strong>
                </span>
                <span role="cell" className="pill">
                  {tripTypes.find((t) => t.value === item.tripType)?.label || item.tripType}
                </span>
                <span role="cell" className="state-cell">
                  <span className={statusBadge(item.status)}>
                    {statusOptions.find((s) => s.value === item.status)?.label ||
                      item.status}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
