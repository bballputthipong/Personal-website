import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const adminCookie = 'admin_session'
export const sessionLifetime = 60 * 60 * 8

export function equalSecret(left: string, right: string) {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

function sign(expiry: string) {
  const secret = process.env.ADMIN_SESSION_SECRET
  return secret && createHmac('sha256', secret).update(expiry).digest('base64url')
}

export function createAdminSession() {
  const expiry = String(Math.floor(Date.now() / 1_000) + sessionLifetime)
  const signature = sign(expiry)
  return signature ? `${expiry}.${signature}` : null
}

export function validAdminSession(value?: string) {
  if (!value) return false
  const [expiry, signature, extra] = value.split('.')
  if (!expiry || !signature || extra !== undefined || !/^\d+$/.test(expiry) || Number(expiry) <= Date.now() / 1_000) return false
  const expected = sign(expiry)
  return Boolean(expected && equalSecret(signature, expected))
}

export async function isAdmin() {
  return validAdminSession((await cookies()).get(adminCookie)?.value)
}

export async function requireAdmin() {
  if (!await isAdmin()) throw new Error('Administrator sign-in required')
}
