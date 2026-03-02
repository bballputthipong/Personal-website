import { Download, Briefcase, GraduationCap, Award } from 'lucide-react'
import Image from 'next/image'

export default function AboutPage() {
    const workExperience = [
        {
            year: 'Apr 2025 - Dec 2025',
            title: 'Associate Consultant (Full-time Contract)',
            company: 'Willis Towers Watson',
            description: 'Specialized in Work & Rewards advisory. Delivered data-driven consulting on compensation frameworks, performance metrics, and organizational restructuring.'
        },
        {
            year: 'Jan 2025 - Present',
            title: 'Co-founder & Creative Director',
            company: 'Hausu Kinora',
            description: 'Developed comprehensive brand identity and marketing strategies. Interfaced extensively with stakeholders, optimizing working capital and logistics to achieve 20,000 THB target revenue within week one.'
        },
        {
            year: 'Aug 2024 - Present',
            title: 'Editor in Chief & Content Creator',
            company: 'Econ Chula Investment Club (ECIC)',
            description: 'Spearheaded financial content creation and editorial direction. Analyzed complex macroeconomic trends to synthesize accessible, high-engagement financial literacy materials.'
        },
        {
            year: 'Jan 2024 - Apr 2024',
            title: 'Management Consultant (Contract)',
            company: 'CU Consulting Club',
            description: 'Formulated market gap analyses and technology transformation strategies for SME clients. Delivered finalized business strategy and B2B growth proposals to key stakeholders.'
        }
    ]

    const education = [
        {
            year: 'Aug 2022 - May 2026',
            title: 'B.A. Economics',
            company: 'Chulalongkorn University',
            description: 'Specializing in Monetary Policy, Financial Economics, and Quantitative Analysis. GPA: 3.24. Key involvement: Vice President of PR at Vatasilp Chula Debate Club.'
        }
    ]

    const skills = [
        { category: 'Analysis & Economics', items: ['DSGE Modeling', 'Panel Data Regression', 'Time-Series Modeling', 'Hedonic Pricing', 'Financial Feasibility'] },
        { category: 'Strategy & Business', items: ['Market Gap Analysis', 'B2B Growth Strategy', 'Financial Projection', 'Content Creation & Storytelling'] },
        { category: 'Tools & Software', items: ['Adobe Photoshop', 'Illustrator', 'Google Workspace', 'Notion'] },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

                {/* Left Column: Bio & Skills */}
                <div className="lg:col-span-1">
                    <div className="sticky top-28">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="relative w-24 h-24 overflow-hidden border-2 border-slate-200 shrink-0">
                                <Image src="/uploads/profile-pic.jpg" alt="Putthipong Sakunyangyuncharoen" fill className="object-cover" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#051c2c] leading-tight">Putthipong<br />S.</h1>
                        </div>

                        <p className="text-slate-600 text-xl font-serif font-light mb-8 leading-relaxed italic">
                            I am an Economics professional from Chulalongkorn University with full-time experience as an Associate Consultant, specializing in business strategy, financial analysis, and organizational development. My expertise bridges financial modeling, equity research, and data-driven strategy. I am deeply passionate about leveraging data science—including the application of LLMs and textual analysis—to decode complex market narratives and drive actionable insights. Beyond my professional work, I am an avid runner and rock climber, always embracing discipline and the next big challenge.
                        </p>

                        <a
                            href="/Putthipong_Sakunyangyuncharoen_Resume.pdf" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-6 py-3 bg-[#051c2c] hover:bg-[#007bff] text-white font-medium transition-colors w-full mb-12 shadow-md hover:shadow-lg"
                        >
                            <Download size={20} className="mr-2" />
                            Download Full CV
                        </a>

                        <h3 className="text-xl font-bold text-[#051c2c] mb-6 flex items-center gap-2">
                            <Award className="text-[#007bff]" /> Core Capabilities
                        </h3>

                        <div className="space-y-6">
                            {skills.map((skillGroup) => (
                                <div key={skillGroup.category}>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">{skillGroup.category}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skillGroup.items.map((item) => (
                                            <span key={item} className="px-3 py-1 bg-slate-50 border border-[#007bff]/20 text-[#007bff] text-[13px] font-semibold tracking-wide shadow-sm">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline */}
                <div className="lg:col-span-2 space-y-16">
                    {/* Career Section */}
                    <section>
                        <h2 className="text-3xl font-serif font-bold text-[#051c2c] mb-10 border-b-2 border-slate-200 pb-4 flex items-center gap-3">
                            <Briefcase className="text-[#007bff]" size={28} /> Career Journey
                        </h2>

                        <div className="relative border-l-2 border-slate-200 ml-4 md:ml-6 space-y-12">
                            {workExperience.map((item, index) => (
                                <div key={index} className="relative pl-8 md:pl-12">
                                    <div className="absolute -left-[13px] top-1 h-6 w-6 bg-white border-2 border-[#007bff] flex items-center justify-center">
                                        <div className="h-2 w-2 bg-[#007bff]" />
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                                        <span className="text-[#007bff] font-bold text-sm tracking-widest uppercase">{item.year}</span>
                                        <div className="hidden md:block w-4 h-px bg-slate-200" />
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-xl font-bold text-[#051c2c]">{item.title}</h3>
                                        </div>
                                    </div>
                                    {item.company && (
                                        <h4 className="text-md font-medium text-slate-500 mb-3">{item.company}</h4>
                                    )}

                                    <p className="text-slate-600 leading-relaxed bg-white p-6 border border-slate-200 shadow-sm relative">
                                        <span className="absolute top-0 left-0 w-1 h-full bg-[#007bff] opacity-20"></span>
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Education Section */}
                    <section>
                        <h2 className="text-3xl font-serif font-bold text-[#051c2c] mb-10 border-b-2 border-slate-200 pb-4 flex items-center gap-3">
                            <GraduationCap className="text-[#007bff]" size={28} /> Education
                        </h2>

                        <div className="relative border-l-2 border-slate-200 ml-4 md:ml-6 space-y-12">
                            {education.map((item, index) => (
                                <div key={index} className="relative pl-8 md:pl-12">
                                    <div className="absolute -left-[13px] top-1 h-6 w-6 bg-white border-2 border-[#007bff] flex items-center justify-center">
                                        <div className="h-2 w-2 bg-[#007bff]" />
                                    </div>

                                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                                        <span className="text-[#007bff] font-bold text-sm tracking-widest uppercase">{item.year}</span>
                                        <div className="hidden md:block w-4 h-px bg-slate-200" />
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-xl font-bold text-[#051c2c]">{item.title}</h3>
                                        </div>
                                    </div>
                                    {item.company && (
                                        <h4 className="text-md font-medium text-slate-500 mb-3">{item.company}</h4>
                                    )}

                                    <p className="text-slate-600 leading-relaxed bg-white p-6 border border-slate-200 shadow-sm relative">
                                        <span className="absolute top-0 left-0 w-1 h-full bg-[#007bff] opacity-20"></span>
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
