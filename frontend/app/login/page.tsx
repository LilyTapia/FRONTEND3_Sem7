import LoginClient from './LoginClient'

// Fuerza render dinámico en servidor para esta vista (SSR on-demand).
export const dynamic = 'force-dynamic'

export default function LoginPage() {
  return <LoginClient />
}
