const TOKEN_KEY = 'authToken'
const PENDING_EMAIL_KEY = 'pendingEmail'
const USER_EMAIL_KEY = 'userEmail'
const USER_NAME_KEY = 'userName'
const AUTH_PROVIDER_KEY = 'authProvider'
const AVATAR_KEY = 'userAvatar'

// Utilidades de almacenamiento: manejan token y datos básicos en localStorage/sessionStorage
export const getToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)

export const setToken = (token, useSession = false) => {
  const targetStorage = useSession ? sessionStorage : localStorage
  const otherStorage = useSession ? localStorage : sessionStorage
  targetStorage.setItem(TOKEN_KEY, token)
  otherStorage.removeItem(TOKEN_KEY)
}

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

export const getPendingEmail = () => sessionStorage.getItem(PENDING_EMAIL_KEY)

export const setPendingEmail = (email) => {
  sessionStorage.setItem(PENDING_EMAIL_KEY, email)
}

export const clearPendingEmail = () => {
  sessionStorage.removeItem(PENDING_EMAIL_KEY)
}

export const getUserEmail = () =>
  localStorage.getItem(USER_EMAIL_KEY) || sessionStorage.getItem(USER_EMAIL_KEY)

export const setUserEmail = (email, useSession = false) => {
  const targetStorage = useSession ? sessionStorage : localStorage
  const otherStorage = useSession ? localStorage : sessionStorage
  targetStorage.setItem(USER_EMAIL_KEY, email)
  otherStorage.removeItem(USER_EMAIL_KEY)
}

export const clearUserEmail = () => {
  localStorage.removeItem(USER_EMAIL_KEY)
  sessionStorage.removeItem(USER_EMAIL_KEY)
}

export const getUserName = () =>
  localStorage.getItem(USER_NAME_KEY) || sessionStorage.getItem(USER_NAME_KEY)

export const setUserName = (name, useSession = false) => {
  const targetStorage = useSession ? sessionStorage : localStorage
  const otherStorage = useSession ? localStorage : sessionStorage
  if (name) {
    targetStorage.setItem(USER_NAME_KEY, name)
  }
  otherStorage.removeItem(USER_NAME_KEY)
}

export const clearUserName = () => {
  localStorage.removeItem(USER_NAME_KEY)
  sessionStorage.removeItem(USER_NAME_KEY)
}

export const getAuthProvider = () =>
  localStorage.getItem(AUTH_PROVIDER_KEY) ||
  sessionStorage.getItem(AUTH_PROVIDER_KEY) ||
  'local'

export const setAuthProvider = (provider, useSession = false) => {
  const targetStorage = useSession ? sessionStorage : localStorage
  const otherStorage = useSession ? localStorage : sessionStorage
  targetStorage.setItem(AUTH_PROVIDER_KEY, provider || 'local')
  otherStorage.removeItem(AUTH_PROVIDER_KEY)
}

export const clearAuthProvider = () => {
  localStorage.removeItem(AUTH_PROVIDER_KEY)
  sessionStorage.removeItem(AUTH_PROVIDER_KEY)
}

export const getAvatar = () =>
  localStorage.getItem(AVATAR_KEY) || sessionStorage.getItem(AVATAR_KEY)

export const setAvatar = (avatar, useSession = false) => {
  const targetStorage = useSession ? sessionStorage : localStorage
  const otherStorage = useSession ? localStorage : sessionStorage
  if (avatar) {
    targetStorage.setItem(AVATAR_KEY, avatar)
  }
  otherStorage.removeItem(AVATAR_KEY)
}

export const clearAvatar = () => {
  localStorage.removeItem(AVATAR_KEY)
  sessionStorage.removeItem(AVATAR_KEY)
}
