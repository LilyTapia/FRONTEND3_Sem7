import type { TravelRequest, TravelStatus } from '../../services/travelService'
import TravelListSkeleton from './TravelListSkeleton'
import { statusOptions, tripTypes, type FilterStatus } from './types'

type TravelRequestsListProps = {
  role: 'agente' | 'cliente'
  requests: TravelRequest[]
  loading: boolean
  serverError: string
  filterStatus: FilterStatus
  selectedIds: string[]
  isDeleting: boolean
  onFilterChange: (value: FilterStatus) => void
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  onDeleteSelected: () => void
}

const statusBadge = (status: TravelStatus): string => {
  if (status === 'pendiente') return 'badge yellow'
  if (status === 'en_proceso') return 'badge blue'
  return 'badge green'
}

export default function TravelRequestsList({
  role,
  requests,
  loading,
  serverError,
  filterStatus,
  selectedIds,
  isDeleting,
  onFilterChange,
  onToggleSelect,
  onToggleSelectAll,
  onDeleteSelected,
}: TravelRequestsListProps) {
  const allSelected = requests.length > 0 && selectedIds.length === requests.length

  return (
    <div className="card travel-list">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Solicitudes registradas</p>
          <h2>Listado y estado</h2>
          <p className="subtitle">
            {role === 'agente'
              ? 'Filtra, selecciona y elimina solicitudes cuando sea necesario.'
              : 'Visualizas únicamente las solicitudes asociadas a tu correo.'}
          </p>
        </div>
        <div className="list-toolbar">
          <select
            className="status-select"
            value={filterStatus}
            onChange={(event) => onFilterChange(event.target.value as FilterStatus)}
          >
            <option value="todos">Todos</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {role === 'agente' && (
            <button
              type="button"
              className="secondary"
              onClick={onDeleteSelected}
              disabled={selectedIds.length === 0 || isDeleting}
            >
              {isDeleting
                ? 'Eliminando...'
                : `Eliminar seleccionadas (${selectedIds.length})`}
            </button>
          )}
        </div>
      </div>

      {serverError && <div className="alert error">{serverError}</div>}
      {loading ? (
        <TravelListSkeleton rows={5} />
      ) : requests.length === 0 ? (
        <p className="muted">Aún no hay solicitudes registradas.</p>
      ) : (
        <div className="requests-table" role="table" aria-label="Solicitudes de viaje">
          <div className="table-head" role="row">
            <span role="columnheader" className="select-col">
              {role === 'agente' ? (
                <input
                  type="checkbox"
                  aria-label="Seleccionar todas"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                />
              ) : (
                'Interno'
              )}
            </span>
            <span role="columnheader">Cliente</span>
            <span role="columnheader">Ruta</span>
            <span role="columnheader">Fechas</span>
            <span role="columnheader">Tipo</span>
            <span role="columnheader">Estado</span>
          </div>
          {requests.map((item) => (
            <div className="table-row" role="row" key={item.id}>
              <span role="cell" className="mono select-col">
                {role === 'agente' && (
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar solicitud ${item.id}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => onToggleSelect(item.id)}
                  />
                )}
                {role === 'agente' ? (
                  <strong>{item.id}</strong>
                ) : (
                  <small>Solo agente</small>
                )}
              </span>
              <span role="cell">
                <strong>{item.clientName}</strong>
                <small>{item.clientEmail}</small>
                <small>RUT: {item.clientId}</small>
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
                <small>Registro</small>
                <strong>{new Date(item.createdAt).toLocaleString()}</strong>
              </span>
              <span role="cell" className="pill">
                {tripTypes.find((trip) => trip.value === item.tripType)?.label ||
                  item.tripType}
              </span>
              <span role="cell" className="state-cell">
                <span className={statusBadge(item.status)}>
                  {statusOptions.find((status) => status.value === item.status)?.label ||
                    item.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
