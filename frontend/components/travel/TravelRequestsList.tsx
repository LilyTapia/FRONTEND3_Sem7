import type { TravelRequest, TravelStatus } from '../../services/travelService'
import TravelListSkeleton from './TravelListSkeleton'
import { statusOptions, tripTypes, type FilterStatus } from './types'
import { useTranslation } from '../../i18n/useAppTranslation'
import { formatLocalizedDateTime } from '../../i18n/format'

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
  const { t, i18n } = useTranslation()
  const allSelected = requests.length > 0 && selectedIds.length === requests.length

  return (
    <div className="card travel-list">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">{t('travel.list.eyebrow')}</p>
          <h2>{t('travel.list.title')}</h2>
          <p className="subtitle">
            {role === 'agente'
              ? t('travel.list.subtitleAgent')
              : t('travel.list.subtitleClient')}
          </p>
        </div>
        <div className="list-toolbar">
          <select
            className="status-select"
            value={filterStatus}
            onChange={(event) => onFilterChange(event.target.value as FilterStatus)}
          >
            <option value="todos">{t('travel.list.all')}</option>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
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
                ? t('travel.list.deleting')
                : t('travel.list.deleteSelected', { count: selectedIds.length })}
            </button>
          )}
        </div>
      </div>

      {serverError && <div className="alert error">{serverError}</div>}
      {loading ? (
        <TravelListSkeleton rows={5} />
      ) : requests.length === 0 ? (
        <p className="muted">{t('travel.list.empty')}</p>
      ) : (
        <div
          className="requests-table"
          role="table"
          aria-label={t('travel.list.tableAria')}
        >
          <div className="table-head" role="row">
            <span role="columnheader" className="select-col">
              {role === 'agente' ? (
                <input
                  type="checkbox"
                  aria-label={t('travel.list.selectAll')}
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                />
              ) : (
                t('travel.list.internal')
              )}
            </span>
            <span role="columnheader">{t('travel.list.client')}</span>
            <span role="columnheader">{t('travel.list.route')}</span>
            <span role="columnheader">{t('travel.list.dates')}</span>
            <span role="columnheader">{t('travel.list.type')}</span>
            <span role="columnheader">{t('travel.list.status')}</span>
          </div>
          {requests.map((item) => (
            <div className="table-row" role="row" key={item.id}>
              <span role="cell" className="mono select-col">
                {role === 'agente' && (
                  <input
                    type="checkbox"
                    aria-label={t('travel.list.selectOne', { id: item.id })}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => onToggleSelect(item.id)}
                  />
                )}
                {role === 'agente' ? (
                  <strong>{item.id}</strong>
                ) : (
                  <small>{t('travel.list.agentOnly')}</small>
                )}
              </span>
              <span role="cell">
                <strong>{item.clientName}</strong>
                <small>{item.clientEmail}</small>
                <small>{t('travel.list.rut')}: {item.clientId}</small>
              </span>
              <span role="cell">
                <small>{t('travel.list.origin')}</small>
                <strong>{item.origin}</strong>
                <small>{t('travel.list.destination')}</small>
                <strong>{item.destination}</strong>
              </span>
              <span role="cell">
                <small>{t('travel.list.departure')}</small>
                <strong>{formatLocalizedDateTime(item.departureAt, i18n.language)}</strong>
                <small>{t('travel.list.return')}</small>
                <strong>{formatLocalizedDateTime(item.returnAt, i18n.language)}</strong>
                <small>{t('travel.list.registered')}</small>
                <strong>{formatLocalizedDateTime(item.createdAt, i18n.language)}</strong>
              </span>
              <span role="cell" className="pill">
                {t(
                  tripTypes.find((trip) => trip.value === item.tripType)?.labelKey ||
                    item.tripType,
                )}
              </span>
              <span role="cell" className="state-cell">
                <span className={statusBadge(item.status)}>
                  {t(
                    statusOptions.find((status) => status.value === item.status)
                      ?.labelKey || item.status,
                  )}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
