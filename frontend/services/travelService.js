import { API_BASE_URL } from './authService.js'

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = data?.message || data?.error || 'Solicitud fallida.'
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}

export const getTravelRequests = async (status) => {
  const url = new URL(`${API_BASE_URL}/travel-requests`)
  if (status) url.searchParams.set('status', status)
  const response = await fetch(url.toString(), { cache: 'no-store' })
  return handleResponse(response)
}

export const createTravelRequest = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/travel-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(response)
}

export const updateTravelStatus = async (id, status) => {
  const response = await fetch(`${API_BASE_URL}/travel-requests/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  return handleResponse(response)
}
