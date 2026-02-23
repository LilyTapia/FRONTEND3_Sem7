export const getLocaleFromLanguage = (language: string): string =>
  language.startsWith('en') ? 'en-US' : 'es-CL'

export const formatLocalizedDateTime = (
  isoDateTime: string,
  language: string,
): string => {
  const parsed = new Date(isoDateTime)
  if (Number.isNaN(parsed.getTime())) return '-'

  return new Intl.DateTimeFormat(getLocaleFromLanguage(language), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}
