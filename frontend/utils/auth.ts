const isBrowser = (): boolean => typeof window !== 'undefined'

const TOKEN_KEY = 'authToken'
const PENDING_EMAIL_KEY = 'pendingEmail'
const USER_EMAIL_KEY = 'userEmail'
const USER_NAME_KEY = 'userName'
const USER_ROLE_KEY = 'userRole'
const AUTH_PROVIDER_KEY = 'authProvider'
const AVATAR_KEY = 'userAvatar'

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 8

interface BrowserStorage {
  localStorage: Storage
  sessionStorage: Storage
}

const getStorage = (): BrowserStorage | null =>
  isBrowser() ? { localStorage, sessionStorage } : null

// Estas cookies permiten validar sesión y rol desde proxy/SSR, no solo en cliente.
const getCookieValue = (key: string): string | null => {
  if (!isBrowser()) return null
  const encodedKey = `${encodeURIComponent(key)}=`
  const item = document.cookie
    .split('; ')
    .find((part) => part.startsWith(encodedKey))

  if (!item) return null

  const [, rawValue] = item.split('=')
  if (!rawValue) return null

  try {
    return decodeURIComponent(rawValue)
  } catch {
    return rawValue
  }
}

const setCookieValue = (
  key: string,
  value: string,
  maxAgeSeconds = COOKIE_MAX_AGE_SECONDS,
): void => {
  if (!isBrowser()) return
  document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(
    value,
  )}; path=/; max-age=${maxAgeSeconds}; samesite=lax`
}

const clearCookieValue = (key: string): void => {
  if (!isBrowser()) return
  document.cookie = `${encodeURIComponent(key)}=; path=/; max-age=0; samesite=lax`
}

export const getToken = (): string | null => {
  const storage = getStorage()
  if (!storage) return null
  return (
    storage.localStorage.getItem(TOKEN_KEY) ||
    storage.sessionStorage.getItem(TOKEN_KEY) ||
    getCookieValue(TOKEN_KEY)
  )
}

export const setToken = (token: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(TOKEN_KEY, token)
  other.removeItem(TOKEN_KEY)
  // Persistimos también en cookie para rutas protegidas renderizadas en servidor.
  setCookieValue(TOKEN_KEY, token)
}

export const clearToken = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(TOKEN_KEY)
  storage.sessionStorage.removeItem(TOKEN_KEY)
  clearCookieValue(TOKEN_KEY)
}

export const getPendingEmail = (): string | null => {
  const storage = getStorage()
  if (!storage) return null
  return storage.sessionStorage.getItem(PENDING_EMAIL_KEY)
}

export const setPendingEmail = (email: string): void => {
  const storage = getStorage()
  if (!storage) return
  storage.sessionStorage.setItem(PENDING_EMAIL_KEY, email)
}

export const clearPendingEmail = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.sessionStorage.removeItem(PENDING_EMAIL_KEY)
}

export const getUserEmail = (): string | null => {
  const storage = getStorage()
  if (!storage) return null
  return (
    storage.localStorage.getItem(USER_EMAIL_KEY) ||
    storage.sessionStorage.getItem(USER_EMAIL_KEY) ||
    getCookieValue(USER_EMAIL_KEY)
  )
}

export const setUserEmail = (email: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(USER_EMAIL_KEY, email)
  other.removeItem(USER_EMAIL_KEY)
  setCookieValue(USER_EMAIL_KEY, email)
}

export const clearUserEmail = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(USER_EMAIL_KEY)
  storage.sessionStorage.removeItem(USER_EMAIL_KEY)
  clearCookieValue(USER_EMAIL_KEY)
}

export const getUserName = (): string | null => {
  const storage = getStorage()
  if (!storage) return null
  return (
    storage.localStorage.getItem(USER_NAME_KEY) ||
    storage.sessionStorage.getItem(USER_NAME_KEY) ||
    getCookieValue(USER_NAME_KEY)
  )
}

export const setUserName = (name: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  if (name) {
    target.setItem(USER_NAME_KEY, name)
    setCookieValue(USER_NAME_KEY, name)
  } else {
    target.removeItem(USER_NAME_KEY)
    clearCookieValue(USER_NAME_KEY)
  }
  other.removeItem(USER_NAME_KEY)
}

export const clearUserName = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(USER_NAME_KEY)
  storage.sessionStorage.removeItem(USER_NAME_KEY)
  clearCookieValue(USER_NAME_KEY)
}

export const getUserRole = (): string => {
  const storage = getStorage()
  if (!storage) return 'cliente'
  return (
    storage.localStorage.getItem(USER_ROLE_KEY) ||
    storage.sessionStorage.getItem(USER_ROLE_KEY) ||
    getCookieValue(USER_ROLE_KEY) ||
    'cliente'
  )
}

export const setUserRole = (role: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(USER_ROLE_KEY, role || 'cliente')
  other.removeItem(USER_ROLE_KEY)
  setCookieValue(USER_ROLE_KEY, role || 'cliente')
}

export const clearUserRole = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(USER_ROLE_KEY)
  storage.sessionStorage.removeItem(USER_ROLE_KEY)
  clearCookieValue(USER_ROLE_KEY)
}

export const getAuthProvider = (): string => {
  const storage = getStorage()
  if (!storage) return 'local'
  return (
    storage.localStorage.getItem(AUTH_PROVIDER_KEY) ||
    storage.sessionStorage.getItem(AUTH_PROVIDER_KEY) ||
    getCookieValue(AUTH_PROVIDER_KEY) ||
    'local'
  )
}

export const setAuthProvider = (provider: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(AUTH_PROVIDER_KEY, provider || 'local')
  other.removeItem(AUTH_PROVIDER_KEY)
  setCookieValue(AUTH_PROVIDER_KEY, provider || 'local')
}

export const clearAuthProvider = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(AUTH_PROVIDER_KEY)
  storage.sessionStorage.removeItem(AUTH_PROVIDER_KEY)
  clearCookieValue(AUTH_PROVIDER_KEY)
}

export const getAvatar = (): string | null => {
  const storage = getStorage()
  if (!storage) return null
  return (
    storage.localStorage.getItem(AVATAR_KEY) ||
    storage.sessionStorage.getItem(AVATAR_KEY) ||
    getCookieValue(AVATAR_KEY)
  )
}

export const setAvatar = (avatar: string, useSession = false): void => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  if (avatar) {
    target.setItem(AVATAR_KEY, avatar)
    setCookieValue(AVATAR_KEY, avatar)
  } else {
    target.removeItem(AVATAR_KEY)
    clearCookieValue(AVATAR_KEY)
  }
  other.removeItem(AVATAR_KEY)
}

export const clearAvatar = (): void => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(AVATAR_KEY)
  storage.sessionStorage.removeItem(AVATAR_KEY)
  clearCookieValue(AVATAR_KEY)
}
