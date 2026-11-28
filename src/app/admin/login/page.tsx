'use client'

import { useState } from 'react'
import { login } from '@/app/actions/auth'
import { Lock } from 'lucide-react'

export default function LoginPage() {
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        setError(null)
        const result = await login(formData)
        if (result?.error) {
            setError(result.error)
        }
        setLoading(false)
    }

    return (
        <div className="admin-login min-h-screen bg-slate-50 flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-white border border-slate-200 p-8 shadow-md">
                <div className="flex justify-center mb-6">
                    <div className="p-4 bg-slate-50 border border-slate-200">
                        <Lock className="text-[#00508F]" size={32} />
                    </div>
                </div>
                <h1 className="text-2xl font-serif font-bold text-[#051c2c] text-center mb-8">Admin Portal Login</h1>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm text-center">
                        {error}
                    </div>
                )}

                <form action={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="login-username" className="block text-sm font-medium text-slate-600 mb-2">Username</label>
                        <input
                            name="username" id="login-username"
                            type="text"
                            className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors"
                            autoComplete="username" placeholder="Enter username"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="login-password" className="block text-sm font-medium text-slate-600 mb-2">Password</label>
                        <input
                            name="password" id="login-password"
                            type="password"
                            className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors"
                            autoComplete="current-password" placeholder="••••••••"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-[#051c2c] hover:bg-[#00508F] text-white font-bold transition-all disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    )
}
