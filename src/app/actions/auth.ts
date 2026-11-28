'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminCookie, createAdminSession, equalSecret, sessionLifetime } from '@/lib/admin-session'

export async function login(formData: FormData) {
  const username = String(formData.get('username') ?? '')
  const password = String(formData.get('password') ?? '')
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || !equalSecret(username, process.env.ADMIN_USERNAME || 'admin') || !equalSecret(password, expected)) {
    return { error: 'Invalid username or password' }
  }

  const session = createAdminSession()
  if (!session) return { error: 'The admin session is not configured.' }
  const store = await cookies()
  store.set(adminCookie, session, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.LOCAL_PREVIEW !== '1',
    maxAge: sessionLifetime,
    path: '/',
  })
  redirect('/admin')
}

export async function logout() {
  (await cookies()).delete(adminCookie)
  redirect('/admin/login')
}
