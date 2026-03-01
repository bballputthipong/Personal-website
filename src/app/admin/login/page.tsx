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
        <div className="min-h-screen bg-[#040b16] flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-[#0a1526] border border-[#1e293b] rounded-2xl p-8 shadow-2xl">
                <div className="flex justify-center mb-6">
                    <div className="p-4 bg-[#007bff]/10 rounded-full">
                        <Lock className="text-[#007bff]" size={32} />
                    </div>
                </div>
                <h2 className="text-2xl font-serif font-bold text-white text-center mb-8">Admin Portal Login</h2>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                <form action={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
                        <input
                            name="username"
                            type="text"
                            className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors"
                            placeholder="Enter username"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <input
                            name="password"
                            type="password"
                            className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-gradient-to-r from-[#007bff] to-[#b026ff] hover:from-[#0056b3] hover:to-[#8a1ecc] text-white rounded-lg font-bold transition-all disabled:opacity-50"
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    )
}
