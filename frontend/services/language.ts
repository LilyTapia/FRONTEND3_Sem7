export type AppLanguage = 'es' | 'en'

export const LANGUAGE_STORAGE_KEY = 'appLanguage'

export const getRequestLanguage = (): AppLanguage => {
  if (typeof window === 'undefined') return 'es'

  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (stored === 'es' || stored === 'en') {
    return stored
  }

  const browserLanguage = window.navigator.language?.toLowerCase() || ''
  return browserLanguage.startsWith('en') ? 'en' : 'es'
}

export const getLanguageHeaders = (): HeadersInit => {
  const language = getRequestLanguage()
  return {
    'X-Language': language,
    'Accept-Language': language,
  }
}
