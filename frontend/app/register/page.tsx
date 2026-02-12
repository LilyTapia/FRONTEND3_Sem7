import RegisterClient from './RegisterClient'

// Fuerza render dinámico en servidor para esta vista (SSR on-demand).
export const dynamic = 'force-dynamic'

export default function RegisterPage() {
  return <RegisterClient />
}
