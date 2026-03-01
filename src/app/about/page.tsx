import { Download, Briefcase, GraduationCap, Award } from 'lucide-react'
import Image from 'next/image'

export default function AboutPage() {
    const timeline = [
        {
            year: 'Apr 2025 - Dec 2025',
            title: 'Associate Consultant (Full-time Contract)',
            company: 'Willis Towers Watson',
            type: 'work',
            description: 'Specialized in Work & Rewards advisory. Delivered data-driven consulting on compensation frameworks, performance metrics, and organizational restructuring.'
        },
        {
            year: 'Jan 2025 - Present',
            title: 'Co-founder & Creative Director',
            company: 'Hausu Kinora',
            type: 'work',
            description: 'Developed comprehensive brand identity and marketing strategies. Interfaced extensively with stakeholders, optimizing working capital and logistics to achieve 20,000 THB target revenue within week one.'
        },
        {
            year: 'Aug 2024 - Present',
            title: 'Editor in Chief & Content Creator',
            company: 'Econ Chula Investment Club (ECIC)',
            type: 'work',
            description: 'Spearheaded financial content creation and editorial direction. Analyzed complex macroeconomic trends to synthesize accessible, high-engagement financial literacy materials.'
        },
        {
            year: 'Jan 2024 - Apr 2024',
            title: 'Management Consultant (Contract)',
            company: 'CU Consulting Club',
            type: 'work',
            description: 'Formulated market gap analyses and technology transformation strategies for SME clients. Delivered finalized business strategy and B2B growth proposals to key stakeholders.'
        },
        {
            year: 'Aug 2022 - May 2026',
            title: 'B.A. Economics',
            company: 'Chulalongkorn University',
            type: 'education',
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
                            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#1e293b] shrink-0">
                                <Image src="/uploads/profile-pic.jpg" alt="Putthipong Sakunyangyuncharoen" fill className="object-cover" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight">Putthipong<br />S.</h1>
                        </div>

                        <p className="text-slate-300 text-xl font-serif font-light mb-8 leading-relaxed italic">
                            I am an Economics professional from Chulalongkorn University with full-time experience as an Associate Consultant, specializing in business strategy, financial analysis, and organizational development. My expertise bridges financial modeling, equity research, and data-driven strategy. I am deeply passionate about leveraging data science—including the application of LLMs and textual analysis—to decode complex market narratives and drive actionable insights. Beyond my professional work, I am an avid runner and rock climber, always embracing discipline and the next big challenge.
                        </p>

                        <a
                            href="/Putthipong_Sakunyangyuncharoen_Resume.pdf" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-6 py-3 bg-[#007bff] hover:bg-[#0056b3] text-white rounded-lg font-medium transition-colors w-full mb-12 shadow-lg shadow-[#007bff]/20"
                        >
                            <Download size={20} className="mr-2" />
                            Download Full CV
                        </a>

                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Award className="text-[#b026ff]" /> Core Capabilities
                        </h3>

                        <div className="space-y-6">
                            {skills.map((skillGroup) => (
                                <div key={skillGroup.category}>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">{skillGroup.category}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skillGroup.items.map((item) => (
                                            <span key={item} className="px-3 py-1 bg-[#10203a] border border-[#1e293b] text-slate-300 rounded-md text-sm">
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
                <div className="lg:col-span-2">
                    <h2 className="text-3xl font-serif font-bold text-white mb-10 border-b border-[#1e293b] pb-4">Career Journey</h2>

                    <div className="relative border-l-2 border-[#1e293b] ml-4 md:ml-6 space-y-12">
                        {timeline.map((item, index) => (
                            <div key={index} className="relative pl-8 md:pl-12">
                                {/* Timeline Dot */}
                                <div className="absolute -left-[13px] top-1 h-6 w-6 rounded-full bg-[#040b16] border-2 border-[#007bff] flex items-center justify-center">
                                    <div className="h-2 w-2 rounded-full bg-[#007bff]" />
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                                    <span className="text-[#007bff] font-bold text-sm tracking-wider">{item.year}</span>
                                    <div className="hidden md:block w-4 h-px bg-[#1e293b]" />
                                    <div className="flex items-center gap-2">
                                        {item.type === 'work' ? <Briefcase size={16} className="text-[#b026ff]" /> : <GraduationCap size={16} className="text-[#b026ff]" />}
                                        <h3 className="text-xl font-bold text-white">{item.title}</h3>
                                    </div>
                                </div>
                                {item.company && (
                                    <h4 className="text-md font-medium text-slate-400 mb-3">{item.company}</h4>
                                )}

                                <p className="text-slate-400 leading-relaxed bg-[#0a1526] p-6 rounded-xl border border-[#1e293b]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    )
}
