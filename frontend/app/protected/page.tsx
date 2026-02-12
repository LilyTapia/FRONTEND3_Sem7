import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import ProtectedClient from './ProtectedClient'

// Esta página se renderiza por solicitud para respetar estado de sesión actual.
export const dynamic = 'force-dynamic'

const decodeCookie = (value?: string): string => {
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export default async function ProtectedPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('authToken')?.value

  // Guardia en servidor: evita entregar HTML protegido sin sesión válida.
  if (!token) {
    redirect('/login')
  }

  const initialEmail = decodeCookie(cookieStore.get('userEmail')?.value)
  const initialName = decodeCookie(cookieStore.get('userName')?.value)
  const initialRole =
    decodeCookie(cookieStore.get('userRole')?.value) === 'agente'
      ? 'agente'
      : 'cliente'
  const initialProvider =
    decodeCookie(cookieStore.get('authProvider')?.value) || 'local'
  const initialAvatar = decodeCookie(cookieStore.get('userAvatar')?.value)

  return (
    <ProtectedClient
      initialEmail={initialEmail}
      initialName={initialName}
      initialRole={initialRole}
      initialProvider={initialProvider}
      initialAvatar={initialAvatar}
    />
  )
}
