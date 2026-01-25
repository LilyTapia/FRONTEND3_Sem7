export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:4000/api'

// Maneja respuestas JSON y normaliza mensajes de error
const handleResponse = async (response) => {
  const data = await response.json()

  if (!response.ok) {
    const message = data?.message || data?.error || 'Solicitud fallida.'
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return data
}

export const registerUser = async (email, password, firstName, lastName) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, firstName, lastName }),
  })

  return handleResponse(response)
}

export const loginUser = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  return handleResponse(response)
}

export const logoutUser = async () => {
  const response = await fetch(`${API_BASE_URL}/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })

  return handleResponse(response)
}
