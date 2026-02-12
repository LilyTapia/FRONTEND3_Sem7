import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_PATHS = ['/protected', '/solicitudes']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  // Este filtro evita procesar rutas públicas y solo protege vistas con sesión.
  const needsAuth = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )

  if (!needsAuth) {
    return NextResponse.next()
  }

  const token = request.cookies.get('authToken')?.value

  if (!token) {
    // Si no hay token en cookie, forzamos login antes de renderizar la página.
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/protected/:path*', '/solicitudes/:path*'],
}
