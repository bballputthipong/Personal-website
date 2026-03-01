'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
    const username = formData.get('username') as string
    const password = formData.get('password') as string

    // Simple hardcoded credentials for demo purposes
    if (username === 'admin' && password === 'password123') {
        (await cookies()).set('admin_session', 'authenticated', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
        })

        redirect('/admin')
    } else {
        return { error: 'Invalid username or password' }
    }
}

export async function logout() {
    (await cookies()).delete('admin_session')
    redirect('/admin/login')
}
