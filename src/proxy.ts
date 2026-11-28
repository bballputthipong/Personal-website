import { NextResponse, type NextRequest } from 'next/server'
import { adminCookie, validAdminSession } from '@/lib/admin-session'

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/admin/login') return NextResponse.next()
  if (validAdminSession(request.cookies.get(adminCookie)?.value)) return NextResponse.next()
  return NextResponse.redirect(new URL('/admin/login', request.url))
}

export const config = { matcher: '/admin/:path*' }
