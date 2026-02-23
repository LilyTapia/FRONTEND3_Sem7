import type { TravelStatus, TripType } from '../../services/travelService'

export type UserRole = 'agente' | 'cliente'
export type FilterStatus = 'todos' | TravelStatus

export type Option<T extends string> = {
  value: T
  labelKey: string
}

export const statusOptions: Option<TravelStatus>[] = [
  { value: 'pendiente', labelKey: 'travel.status.pending' },
  { value: 'en_proceso', labelKey: 'travel.status.inProgress' },
  { value: 'finalizada', labelKey: 'travel.status.completed' },
]

export const tripTypes: Option<TripType>[] = [
  { value: 'negocios', labelKey: 'travel.tripType.business' },
  { value: 'turismo', labelKey: 'travel.tripType.tourism' },
  { value: 'otros', labelKey: 'travel.tripType.other' },
]

export const suggestedClientNames = [
  'Fabián Gamboa Martínez',
  'Yasna Plaza Morales',
  'Fernanda Quintana Rivera',
  'Esteban Castro Paredes',
]

export type TravelFormValues = {
  clientName: string
  clientEmail: string
  clientId: string
  origin: string
  destination: string
  tripType: TripType
  departureAt: string
  returnAt: string
  status: TravelStatus
  notes: string
}
