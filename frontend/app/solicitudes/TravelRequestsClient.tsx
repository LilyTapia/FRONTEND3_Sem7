"use client"

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useState, type FormEventHandler } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {
  createTravelRequest,
  deleteTravelRequest,
  getTravelRequests,
  type TravelRequest,
  type TravelStatus,
  type TripType,
} from '../../services/travelService'
import { getToken, getUserRole } from '../../utils/auth'
import { RUT_PATTERN, formatRut, isValidChileanRut } from '../../utils/rut'
import {
  statusOptions,
  tripTypes,
  type FilterStatus,
  type TravelFormValues,
  type UserRole,
} from '../../components/travel/types'
import TravelListSkeleton from '../../components/travel/TravelListSkeleton'

// Se carga diferido para no incluir el formulario en el bundle inicial de la vista.
const TravelRequestForm = dynamic(
  () => import('../../components/travel/TravelRequestForm'),
  {
    loading: () => (
      <div className="card register-card">
        <p className="muted">Cargando módulo de formulario...</p>
      </div>
    ),
  },
)

// El listado también se difiere y muestra Skeleton mientras descarga el módulo.
const TravelRequestsList = dynamic(
  () => import('../../components/travel/TravelRequestsList'),
  {
    loading: () => (
      <div className="card travel-list">
        <TravelListSkeleton rows={5} />
      </div>
    ),
  },
)

const schema: yup.ObjectSchema<TravelFormValues> = yup
  .object({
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
      .required('Ingresa el RUT del cliente.')
      .matches(RUT_PATTERN, 'Formato de RUT no válido. Usa 12.345.678-5 o 12345678-5.')
      .test(
        'valid-rut-dv',
        'RUT no válido. Verifica el dígito verificador.',
        (value) => !!value && isValidChileanRut(value),
      ),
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
      .mixed<TripType>()
      .oneOf(tripTypes.map((trip) => trip.value))
      .required('Selecciona el tipo de viaje.'),
    departureAt: yup
      .string()
      .required('Selecciona la fecha y hora de salida.')
      .test(
        'is-valid-date',
        'Fecha de salida no válida.',
        (value) => !!value && !Number.isNaN(new Date(value).getTime()),
      ),
    returnAt: yup
      .string()
      .required('Selecciona la fecha y hora de regreso.')
      .test(
        'is-valid-date',
        'Fecha de regreso no válida.',
        (value) => !!value && !Number.isNaN(new Date(value).getTime()),
      )
      .test(
        'after-departure',
        'La fecha de regreso debe ser posterior a la de salida.',
        (value, ctx) => {
          if (!value || !ctx.parent.departureAt) return false
          const departure = new Date(ctx.parent.departureAt)
          const back = new Date(value)
          return back.getTime() > departure.getTime()
        },
      ),
    status: yup
      .mixed<TravelStatus>()
      .oneOf(statusOptions.map((status) => status.value))
      .default('pendiente')
      .required(),
    notes: yup.string().trim().max(240, 'Máximo 240 caracteres.').default('').defined(),
  })
  .required()

const toIso = (value: string): string => new Date(value).toISOString()

type TravelRequestsClientProps = {
  initialRole: UserRole
}

type TravelViewMode = 'form' | 'list'

export default function TravelRequestsClient({
  initialRole,
}: TravelRequestsClientProps) {
  const router = useRouter()
  const [role, setRole] = useState<UserRole>(initialRole)
  const [viewMode, setViewMode] = useState<TravelViewMode>(
    initialRole === 'agente' ? 'form' : 'list',
  )
  const [requests, setRequests] = useState<TravelRequest[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('todos')
  const [serverError, setServerError] = useState('')
  const [formServerError, setFormServerError] = useState('')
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
    formState: { errors, isSubmitting },
  } = useForm<TravelFormValues>({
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

  const loadRequests = useCallback(async (status: FilterStatus): Promise<void> => {
    setLoading(true)
    setServerError('')
    try {
      const data = await getTravelRequests(status === 'todos' ? undefined : status)
      setRequests(data.items || [])
      setSelectedIds([])
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar las solicitudes.'
      setServerError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Refuerzo cliente: si no hay token local, redirigimos a login.
    if (!getToken()) {
      router.replace('/login')
      return
    }

    const storedRole = getUserRole()
    const resolvedRole = storedRole === 'agente' ? 'agente' : initialRole
    setRole(resolvedRole)
    setViewMode(resolvedRole === 'agente' ? 'form' : 'list')

    // Los clientes abren directamente el listado; para agentes se carga bajo demanda.
    if (resolvedRole === 'cliente') {
      void loadRequests('todos')
    }
  }, [initialRole, loadRequests, router])

  useEffect(() => {
    // El listado y su llamada API se activan cuando el agente abre esa vista.
    if (role === 'agente' && viewMode === 'list') {
      void loadRequests(filterStatus)
    }
  }, [filterStatus, loadRequests, role, viewMode])

  const onSubmit = handleSubmit(async (values) => {
    // Regla de negocio: solo agentes registran nuevas solicitudes.
    if (role !== 'agente') {
      setFormServerError('Solo los agentes pueden registrar solicitudes.')
      return
    }

    setFormServerError('')
    setSuccessMessage('')
    try {
      await createTravelRequest({
        ...values,
        clientId: formatRut(values.clientId),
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
      if (viewMode === 'list') {
        void loadRequests(filterStatus)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo guardar.'
      setFormServerError(message)
    }
  })

  const handleStatusFilter = (value: FilterStatus): void => {
    setFilterStatus(value)
    void loadRequests(value)
  }

  const handleToggleSelect = (id: string): void => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    )
  }

  const handleToggleSelectAll = (): void => {
    setSelectedIds((current) =>
      current.length === requests.length ? [] : requests.map((item) => item.id),
    )
  }

  const handleDeleteSelected = async (): Promise<void> => {
    // El borrado por lote es exclusivo de agente y requiere selección previa.
    if (role !== 'agente' || selectedIds.length === 0) return

    const confirmed = window.confirm(
      `Se eliminarán ${selectedIds.length} solicitudes seleccionadas. ¿Deseas continuar?`,
    )

    if (!confirmed) return

    setIsDeleting(true)
    setServerError('')
    setSuccessMessage('')

    try {
      await Promise.all(selectedIds.map((id) => deleteTravelRequest(id)))
      setSuccessMessage('Solicitudes eliminadas correctamente.')
      await loadRequests(filterStatus)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudieron eliminar las solicitudes.'
      setServerError(message)
    } finally {
      setIsDeleting(false)
    }
  }

  const submitFormHandler: FormEventHandler<HTMLFormElement> = (event) => {
    void onSubmit(event)
  }

  return (
    <section className="travel-layout">
      {role === 'agente' && (
        <div className="view-switch" role="tablist" aria-label="Módulos de solicitudes">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'form'}
            className={`view-switch-btn ${viewMode === 'form' ? 'active' : ''}`}
            onClick={() => setViewMode('form')}
          >
            Registrar solicitud
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            className={`view-switch-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            Ver listado
          </button>
        </div>
      )}

      {role === 'agente' ? (
        viewMode === 'form' ? (
          <TravelRequestForm
            register={register}
            errors={errors}
            onSubmit={submitFormHandler}
            isSubmitting={isSubmitting}
            successMessage={successMessage}
            serverMessage={formServerError}
          />
        ) : null
      ) : (
        <div className="card register-card">
          <p className="eyebrow">Solicitudes de viaje</p>
          <h2>Vista de cliente</h2>
          <p className="subtitle">
            Solo puedes visualizar las solicitudes asociadas a tu cuenta. La creación
            y eliminación están reservadas para agentes.
          </p>
        </div>
      )}

      {(role === 'cliente' || viewMode === 'list') && (
        <TravelRequestsList
          role={role}
          requests={requests}
          loading={loading}
          serverError={serverError}
          filterStatus={filterStatus}
          selectedIds={selectedIds}
          isDeleting={isDeleting}
          onFilterChange={handleStatusFilter}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onDeleteSelected={handleDeleteSelected}
        />
      )}
    </section>
  )
}
