import type { TravelStatus, TripType } from '../../services/travelService'

export type UserRole = 'agente' | 'cliente'
export type FilterStatus = 'todos' | TravelStatus

export type Option<T extends string> = {
  value: T
  label: string
}

export const statusOptions: Option<TravelStatus>[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_proceso', label: 'En proceso' },
  { value: 'finalizada', label: 'Finalizada' },
]

export const tripTypes: Option<TripType>[] = [
  { value: 'negocios', label: 'Negocios' },
  { value: 'turismo', label: 'Turismo' },
  { value: 'otros', label: 'Otros' },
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
