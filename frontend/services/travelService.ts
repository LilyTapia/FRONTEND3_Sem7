import { API_BASE_URL, type ApiError, type FieldError } from './authService'
import { getToken } from '../utils/auth'
import { getLanguageHeaders } from './language'

interface ErrorPayload {
  message?: string
  error?: string
  errors?: FieldError[]
}

export type TravelStatus = 'pendiente' | 'en_proceso' | 'finalizada'
export type TripType = 'negocios' | 'turismo' | 'otros'

export interface TravelRequest {
  id: string
  clientId: string
  clientName: string
  clientEmail: string
  origin: string
  destination: string
  tripType: TripType
  departureAt: string
  returnAt: string
  status: TravelStatus
  notes: string
  createdAt: string
  updatedAt?: string
  createdBy?: string
}

export interface TravelRequestListResponse {
  total: number
  items: TravelRequest[]
}

export interface CreateTravelRequestPayload {
  clientId: string
  clientName: string
  clientEmail: string
  origin: string
  destination: string
  tripType: TripType
  departureAt: string
  returnAt: string
  status: TravelStatus
  notes?: string
}

const handleResponse = async <T>(response: Response): Promise<T> => {
  const data = (await response.json().catch(() => ({}))) as ErrorPayload & T
  if (!response.ok) {
    const message = data?.message || data?.error || 'Solicitud fallida.'
    const error = new Error(message) as ApiError
    error.status = response.status
    if (Array.isArray(data?.errors)) {
      error.fieldErrors = data.errors
    }
    throw error
  }
  return data as T
}

const getAuthHeaders = (): HeadersInit => {
  const token = getToken()
  return {
    ...getLanguageHeaders(),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export const getTravelRequests = async (
  status?: TravelStatus,
): Promise<TravelRequestListResponse> => {
  const url = new URL(`${API_BASE_URL}/travel-requests`)
  if (status) url.searchParams.set('status', status)
  const response = await fetch(url.toString(), {
    cache: 'no-store',
    headers: {
      ...getAuthHeaders(),
    },
  })
  return handleResponse<TravelRequestListResponse>(response)
}

export const createTravelRequest = async (
  payload: CreateTravelRequestPayload,
): Promise<TravelRequest> => {
  const response = await fetch(`${API_BASE_URL}/travel-requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  })
  return handleResponse<TravelRequest>(response)
}

export const updateTravelStatus = async (
  id: string,
  status: TravelStatus,
): Promise<TravelRequest> => {
  const response = await fetch(`${API_BASE_URL}/travel-requests/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ status }),
  })
  return handleResponse<TravelRequest>(response)
}

export const deleteTravelRequest = async (id: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/travel-requests/${id}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders(),
    },
  })
  await handleResponse<{ message: string }>(response)
}
