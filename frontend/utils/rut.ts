export const RUT_PATTERN = /^(?:\d{1,2}(?:\.\d{3}){2}|\d{7,8})-[0-9Kk]$/

export const normalizeRut = (value: string): string =>
  value.replace(/[^0-9kK]/g, '').toUpperCase()

export const formatRut = (value: string): string => {
  const normalized = normalizeRut(value)
  if (normalized.length < 2) return normalized

  const body = normalized.slice(0, -1)
  const dv = normalized.slice(-1)
  const groupedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${groupedBody}-${dv}`
}

const calculateRutDv = (body: string): string => {
  const reversedDigits = body
    .split('')
    .reverse()
    .map((digit) => Number.parseInt(digit, 10))

  let multiplier = 2
  let sum = 0

  for (const digit of reversedDigits) {
    sum += digit * multiplier
    multiplier = multiplier === 7 ? 2 : multiplier + 1
  }

  const remainder = 11 - (sum % 11)
  if (remainder === 11) return '0'
  if (remainder === 10) return 'K'
  return String(remainder)
}

export const isValidChileanRut = (value: string): boolean => {
  const normalized = normalizeRut(value)
  if (!/^\d{7,8}[0-9K]$/.test(normalized)) return false

  const body = normalized.slice(0, -1)
  const dv = normalized.slice(-1)
  return calculateRutDv(body) === dv
}
