import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import TravelRequestsClient from './TravelRequestsClient'

// El listado depende de sesión/rol, por eso se renderiza dinámico en servidor.
export const dynamic = 'force-dynamic'

const decodeCookie = (value?: string): string => {
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export default async function TravelRequestsPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('authToken')?.value

  // Guardia de acceso en servidor para no exponer la vista sin autenticación.
  if (!token) {
    redirect('/login')
  }

  const initialRole =
    decodeCookie(cookieStore.get('userRole')?.value) === 'agente'
      ? 'agente'
      : 'cliente'

  return <TravelRequestsClient initialRole={initialRole} />
}
