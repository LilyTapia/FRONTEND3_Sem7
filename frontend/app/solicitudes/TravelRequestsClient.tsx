"use client"

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useState, type FormEventHandler } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import type { ApiError } from '../../services/authService'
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
import { useTranslation } from '../../i18n/useAppTranslation'

function TravelFormModuleLoading() {
  const { t } = useTranslation()

  return (
    <div className="card register-card">
      <p className="muted">{t('travel.moduleLoading')}</p>
    </div>
  )
}

// Se carga diferido para no incluir el formulario en el bundle inicial de la vista.
const TravelRequestForm = dynamic(
  () => import('../../components/travel/TravelRequestForm'),
  {
    loading: () => <TravelFormModuleLoading />,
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

const toUtcIso = (value: string): string => new Date(value).toISOString()

const toLocalDateTimeInput = (date: Date): string => {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}

const travelFormFieldMap: Record<string, keyof TravelFormValues> = {
  clientName: 'clientName',
  clientEmail: 'clientEmail',
  clientId: 'clientId',
  origin: 'origin',
  destination: 'destination',
  tripType: 'tripType',
  departureAt: 'departureAt',
  returnAt: 'returnAt',
  status: 'status',
  notes: 'notes',
}

type TravelRequestsClientProps = {
  initialRole: UserRole
}

type TravelViewMode = 'form' | 'list'

export default function TravelRequestsClient({
  initialRole,
}: TravelRequestsClientProps) {
  const { t, i18n } = useTranslation()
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

  const schema: yup.ObjectSchema<TravelFormValues> = useMemo(
    () =>
      yup
        .object({
          clientName: yup
            .string()
            .trim()
            .required(t('travel.validation.clientNameRequired'))
            .min(3, t('travel.validation.clientNameMin')),
          clientEmail: yup
            .string()
            .trim()
            .required(t('travel.validation.clientEmailRequired'))
            .email(t('travel.validation.clientEmailInvalid')),
          clientId: yup
            .string()
            .trim()
            .required(t('travel.validation.clientIdRequired'))
            .matches(RUT_PATTERN, t('travel.validation.clientIdFormat'))
            .test(
              'valid-rut-dv',
              t('travel.validation.clientIdInvalid'),
              (value) => !!value && isValidChileanRut(value),
            ),
          origin: yup
            .string()
            .trim()
            .required(t('travel.validation.originRequired'))
            .min(2, t('travel.validation.minTwoChars')),
          destination: yup
            .string()
            .trim()
            .required(t('travel.validation.destinationRequired'))
            .min(2, t('travel.validation.minTwoChars')),
          tripType: yup
            .mixed<TripType>()
            .oneOf(tripTypes.map((trip) => trip.value))
            .required(t('travel.validation.tripTypeRequired')),
          departureAt: yup
            .string()
            .required(t('travel.validation.departureRequired'))
            .test(
              'is-valid-date',
              t('travel.validation.departureInvalid'),
              (value) => !!value && !Number.isNaN(new Date(value).getTime()),
            ),
          returnAt: yup
            .string()
            .required(t('travel.validation.returnRequired'))
            .test(
              'is-valid-date',
              t('travel.validation.returnInvalid'),
              (value) => !!value && !Number.isNaN(new Date(value).getTime()),
            )
            .test(
              'after-departure',
              t('travel.validation.returnAfterDeparture'),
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
          notes: yup
            .string()
            .trim()
            .max(240, t('travel.validation.notesMax'))
            .default('')
            .defined(),
        })
        .required(),
    [i18n.language, t],
  )

  const defaultDeparture = useMemo(() => {
    const now = new Date()
    now.setHours(now.getHours() + 2)
    return toLocalDateTimeInput(now)
  }, [])

  const defaultReturn = useMemo(() => {
    const later = new Date()
    later.setHours(later.getHours() + 26)
    return toLocalDateTimeInput(later)
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<TravelFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientId: '',
      origin: t('travel.form.defaultOrigin'),
      destination: t('travel.form.defaultDestination'),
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
          : t('travel.loadErrorDefault')
      setServerError(message)
    } finally {
      setLoading(false)
    }
  }, [t])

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
      setFormServerError(t('travel.agentOnlyError'))
      return
    }

    setFormServerError('')
    setSuccessMessage('')
    clearErrors()
    try {
      await createTravelRequest({
        ...values,
        clientId: formatRut(values.clientId),
        departureAt: toUtcIso(values.departureAt),
        returnAt: toUtcIso(values.returnAt),
      })
      setSuccessMessage(t('travel.successCreated'))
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
      const apiError = error as ApiError
      const fieldErrors = Array.isArray(apiError.fieldErrors)
        ? apiError.fieldErrors
        : []

      if (fieldErrors.length) {
        const serverMessages: string[] = []
        let mappedAny = false

        for (const fieldError of fieldErrors) {
          const fieldKey = travelFormFieldMap[fieldError.field]
          if (fieldKey) {
            setError(fieldKey, { type: 'server', message: fieldError.message })
            mappedAny = true
          } else {
            serverMessages.push(fieldError.message)
          }
        }

        if (serverMessages.length) {
          setFormServerError(serverMessages.join(' '))
        } else if (!mappedAny) {
          setFormServerError(
            apiError.message || t('travel.saveErrorDefault'),
          )
        }
        return
      }

      const message = error instanceof Error ? error.message : t('travel.saveErrorDefault')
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
      t('travel.deleteConfirm', { count: selectedIds.length }),
    )

    if (!confirmed) return

    setIsDeleting(true)
    setServerError('')
    setSuccessMessage('')

    try {
      await Promise.all(selectedIds.map((id) => deleteTravelRequest(id)))
      setSuccessMessage(t('travel.successDeleted'))
      await loadRequests(filterStatus)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t('travel.deleteErrorDefault')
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
        <div className="view-switch" role="tablist" aria-label={t('travel.view.tabsAria')}>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'form'}
            className={`view-switch-btn ${viewMode === 'form' ? 'active' : ''}`}
            onClick={() => setViewMode('form')}
          >
            {t('travel.view.register')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            className={`view-switch-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            {t('travel.view.list')}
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
          <p className="eyebrow">{t('travel.clientView.eyebrow')}</p>
          <h2>{t('travel.clientView.title')}</h2>
          <p className="subtitle">{t('travel.clientView.subtitle')}</p>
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
