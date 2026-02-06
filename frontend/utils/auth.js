const isBrowser = () => typeof window !== 'undefined'

const TOKEN_KEY = 'authToken'
const PENDING_EMAIL_KEY = 'pendingEmail'
const USER_EMAIL_KEY = 'userEmail'
const USER_NAME_KEY = 'userName'
const AUTH_PROVIDER_KEY = 'authProvider'
const AVATAR_KEY = 'userAvatar'

const getStorage = () => (isBrowser() ? { localStorage, sessionStorage } : null)

export const getToken = () => {
  const storage = getStorage()
  if (!storage) return null
  return storage.localStorage.getItem(TOKEN_KEY) || storage.sessionStorage.getItem(TOKEN_KEY)
}

export const setToken = (token, useSession = false) => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(TOKEN_KEY, token)
  other.removeItem(TOKEN_KEY)
}

export const clearToken = () => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(TOKEN_KEY)
  storage.sessionStorage.removeItem(TOKEN_KEY)
}

export const getPendingEmail = () => {
  const storage = getStorage()
  if (!storage) return null
  return storage.sessionStorage.getItem(PENDING_EMAIL_KEY)
}

export const setPendingEmail = (email) => {
  const storage = getStorage()
  if (!storage) return
  storage.sessionStorage.setItem(PENDING_EMAIL_KEY, email)
}

export const clearPendingEmail = () => {
  const storage = getStorage()
  if (!storage) return
  storage.sessionStorage.removeItem(PENDING_EMAIL_KEY)
}

export const getUserEmail = () => {
  const storage = getStorage()
  if (!storage) return null
  return storage.localStorage.getItem(USER_EMAIL_KEY) || storage.sessionStorage.getItem(USER_EMAIL_KEY)
}

export const setUserEmail = (email, useSession = false) => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(USER_EMAIL_KEY, email)
  other.removeItem(USER_EMAIL_KEY)
}

export const clearUserEmail = () => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(USER_EMAIL_KEY)
  storage.sessionStorage.removeItem(USER_EMAIL_KEY)
}

export const getUserName = () => {
  const storage = getStorage()
  if (!storage) return null
  return storage.localStorage.getItem(USER_NAME_KEY) || storage.sessionStorage.getItem(USER_NAME_KEY)
}

export const setUserName = (name, useSession = false) => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  if (name) target.setItem(USER_NAME_KEY, name)
  other.removeItem(USER_NAME_KEY)
}

export const clearUserName = () => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(USER_NAME_KEY)
  storage.sessionStorage.removeItem(USER_NAME_KEY)
}

export const getAuthProvider = () => {
  const storage = getStorage()
  if (!storage) return 'local'
  return (
    storage.localStorage.getItem(AUTH_PROVIDER_KEY) ||
    storage.sessionStorage.getItem(AUTH_PROVIDER_KEY) ||
    'local'
  )
}

export const setAuthProvider = (provider, useSession = false) => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  target.setItem(AUTH_PROVIDER_KEY, provider || 'local')
  other.removeItem(AUTH_PROVIDER_KEY)
}

export const clearAuthProvider = () => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(AUTH_PROVIDER_KEY)
  storage.sessionStorage.removeItem(AUTH_PROVIDER_KEY)
}

export const getAvatar = () => {
  const storage = getStorage()
  if (!storage) return null
  return storage.localStorage.getItem(AVATAR_KEY) || storage.sessionStorage.getItem(AVATAR_KEY)
}

export const setAvatar = (avatar, useSession = false) => {
  const storage = getStorage()
  if (!storage) return
  const target = useSession ? storage.sessionStorage : storage.localStorage
  const other = useSession ? storage.localStorage : storage.sessionStorage
  if (avatar) target.setItem(AVATAR_KEY, avatar)
  other.removeItem(AVATAR_KEY)
}

export const clearAvatar = () => {
  const storage = getStorage()
  if (!storage) return
  storage.localStorage.removeItem(AVATAR_KEY)
  storage.sessionStorage.removeItem(AVATAR_KEY)
}
