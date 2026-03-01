import { Mail, MapPin, Linkedin } from 'lucide-react'

export default function ContactPage() {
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

                    <form action="mailto:Putthipongsakun.work@gmail.com" method="post" encType="text/plain" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium text-slate-300">Full Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors"
                                    placeholder="Jane Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium text-slate-300">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors"
                                    placeholder="your@email.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="subject" className="text-sm font-medium text-slate-300">Subject / Inquiry Type</label>
                            <select
                                id="subject"
                                name="subject"
                                className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors appearance-none"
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
                                rows={5}
                                className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#007bff] transition-colors resize-none"
                                placeholder="How can I help you?"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-gradient-to-r from-[#007bff] to-[#b026ff] hover:from-[#0056b3] hover:to-[#8a1ecc] text-white rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                        >
                            Send Inquiry
                        </button>
                    </form>
                </div>

            </div>
        </div>
    )
}
