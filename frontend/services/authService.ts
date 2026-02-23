import { getLanguageHeaders } from './language'

export const API_BASE_URL =
  (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api'

export interface FieldError {
  field: string
  message: string
}

export interface ApiError extends Error {
  status?: number
  fieldErrors?: FieldError[]
}

interface ErrorPayload {
  message?: string
  error?: string
  errors?: FieldError[]
}

export interface AuthUser {
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  role?: 'agente' | 'cliente'
}

export interface RegisterResponse {
  message: string
  user: AuthUser
}

export interface LoginResponse {
  message: string
  token: string
  user: AuthUser
}

export interface LogoutResponse {
  message: string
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

export const registerUser = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  role: 'agente' | 'cliente',
): Promise<RegisterResponse> => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getLanguageHeaders() },
    body: JSON.stringify({ email, password, firstName, lastName, role }),
  })
  return handleResponse<RegisterResponse>(response)
}

export const loginUser = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getLanguageHeaders() },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse<LoginResponse>(response)
}

export const logoutUser = async (): Promise<LogoutResponse> => {
  const response = await fetch(`${API_BASE_URL}/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getLanguageHeaders() },
  })
  return handleResponse<LogoutResponse>(response)
}
