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
                    <h1 className="text-5xl font-serif font-bold text-[#051c2c] mb-6 leading-tight">
                        Let's discuss your next strategic move.
                    </h1>
                    <p className="text-xl text-slate-600 font-light mb-12">
                        Whether you are looking for in-depth equity research, operational strategy consulting, or data-driven insights, I am available for select engagements.
                    </p>

                    <div className="space-y-8">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white border border-slate-200">
                                <Mail className="text-[#00508F]" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Email</h4>
                                <a href="mailto:Putthipongsakun.work@gmail.com" className="text-lg font-medium text-[#051c2c] hover:text-[#00508F] transition-colors">
                                    Putthipongsakun.work@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white border border-slate-200">
                                <Linkedin className="text-[#00508F]" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Network</h4>
                                <a href="https://www.linkedin.com/in/putthipong-sakunyangyuncheroen-4464b6223/" target="_blank" rel="noopener noreferrer" className="text-lg font-medium text-[#051c2c] hover:text-[#00508F] transition-colors">
                                    Connect on LinkedIn
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white border border-slate-200">
                                <MapPin className="text-[#00508F]" size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-1">Location</h4>
                                <span className="text-lg font-medium text-[#051c2c]">
                                    Wattana, Bangkok, Thailand
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Form */}
                <div className="bg-white border border-slate-200 p-8 shadow-sm relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00508F]/10 to-transparent pointer-events-none" />

                    <h3 className="text-2xl font-serif font-bold text-[#051c2c] mb-6">Send a Message</h3>

                    {/* Status Messages */}
                    {state?.success && (
                        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-600">
                            <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0" />
                            <p className="text-sm font-medium">{state.message}</p>
                        </div>
                    )}

                    {state?.error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 flex items-start gap-3 text-red-600">
                            <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                            <p className="text-sm font-medium">{state.error}</p>
                        </div>
                    )}

                    <form ref={formRef} action={formAction} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium text-slate-600">Full Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    required
                                    disabled={isPending}
                                    className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors disabled:opacity-50"
                                    placeholder="Jane Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium text-slate-600">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    required
                                    disabled={isPending}
                                    className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors disabled:opacity-50"
                                    placeholder="your@email.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="subject" className="text-sm font-medium text-slate-600">Subject / Inquiry Type</label>
                            <select
                                id="subject"
                                name="subject"
                                disabled={isPending}
                                className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors appearance-none disabled:opacity-50"
                            >
                                <option>Consulting Engagement</option>
                                <option>Speaking Opportunity</option>
                                <option>Financial Modeling Request</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="message" className="text-sm font-medium text-slate-600">Message</label>
                            <textarea
                                id="message"
                                name="message"
                                required
                                rows={5}
                                disabled={isPending}
                                className="w-full bg-white border border-slate-300 px-4 py-3 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors resize-none disabled:opacity-50"
                                placeholder="How can I help you?"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isPending}
                            className="w-full py-4 flex items-center justify-center gap-2 bg-[#051c2c] hover:bg-[#00508F] text-white font-bold text-lg transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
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
