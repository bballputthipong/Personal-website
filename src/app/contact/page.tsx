'use client'

import { useActionState, useEffect, useRef } from 'react'
import { Mail, MapPin, Linkedin, Loader2, CheckCircle2, AlertCircle, Send } from 'lucide-react'
import { sendContactEmail } from '@/app/actions/contact'

export default function ContactPage() {
    const [state, formAction, isPending] = useActionState(sendContactEmail, null)
    const formRef = useRef<HTMLFormElement>(null)

    // Clear form on success
    useEffect(() => {
        if (state?.success) {
            formRef.current?.reset()
        }
    }, [state])

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                {/* Left Column: Info */}
                <div>
                    <h1 className="text-5xl font-serif font-bold text-white mb-6 leading-tight">
                        Let's discuss your next strategic move.
                    </h1>
                    <p className="text-xl text-slate-300 font-light mb-12">
                        Whether you are looking for in-depth equity research, operational strategy consulting, or data-driven insights, I am available for select engagements.
                    </p>

                    <div className="space-y-8">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-[#0a1526] border border-[#1e293b] rounded-lg">
                                <Mail className="text-[#007bff]" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Email</h4>
                                <a href="mailto:Putthipongsakun.work@gmail.com" className="text-lg font-medium text-white hover:text-[#007bff] transition-colors">
                                    Putthipongsakun.work@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-[#0a1526] border border-[#1e293b] rounded-lg">
                                <Linkedin className="text-[#b026ff]" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Network</h4>
                                <a href="https://www.linkedin.com/in/putthipong-sakunyangyuncheroen-4464b6223/" target="_blank" rel="noopener noreferrer" className="text-lg font-medium text-white hover:text-[#b026ff] transition-colors">
                                    Connect on LinkedIn
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-[#0a1526] border border-[#1e293b] rounded-lg">
                                <MapPin className="text-emerald-500" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Location</h4>
                                <span className="text-lg font-medium text-white">
                                    Wattana, Bangkok, Thailand
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Form */}
                <div className="bg-[#0a1526] border border-[#1e293b] rounded-2xl p-8 shadow-2xl relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#007bff]/20 to-transparent rounded-tr-2xl pointer-events-none" />

                    <h3 className="text-2xl font-serif font-bold text-white mb-6">Send a Message</h3>

                    {/* Status Messages */}
                    {state?.success && (
                        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3 text-emerald-500">
                            <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" />
                            <p className="text-sm font-medium">{state.message}</p>
                        </div>
                    )}

                    {state?.error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-500">
                            <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                            <p className="text-sm font-medium">{state.error}</p>
                        </div>
                    )}

                    <form ref={formRef} action={formAction} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium text-slate-300">Full Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    required
                                    disabled={isPending}
                                    className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors disabled:opacity-50"
                                    placeholder="Jane Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium text-slate-300">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    required
                                    disabled={isPending}
                                    className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors disabled:opacity-50"
                                    placeholder="your@email.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="subject" className="text-sm font-medium text-slate-300">Subject / Inquiry Type</label>
                            <select
                                id="subject"
                                name="subject"
                                disabled={isPending}
                                className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors appearance-none disabled:opacity-50"
                            >
                                <option>Consulting Engagement</option>
                                <option>Speaking Opportunity</option>
                                <option>Financial Modeling Request</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="message" className="text-sm font-medium text-slate-300">Message</label>
                            <textarea
                                id="message"
                                name="message"
                                required
                                rows={5}
                                disabled={isPending}
                                className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors resize-none disabled:opacity-50"
                                placeholder="How can I help you?"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full py-4 flex items-center justify-center gap-2 bg-gradient-to-r from-[#007bff] to-[#b026ff] hover:from-[#0056b3] hover:to-[#8a1ecc] text-white rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send size={18} />
                                    Send Inquiry via Secure Relay
                                </>
                            )}
                        </button>
                    </form>
                </div>

            </div>
        </div>
    )
}
