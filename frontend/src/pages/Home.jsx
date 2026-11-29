import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useTheme } from '../context/ThemeContext'
import InteractiveMLPlayground from '../components/InteractiveMLPlayground'
import FluidBackground from '../components/FluidBackground'

const Home = () => {
    const { theme } = useTheme()
    const isDark = theme === 'dark'

    return (
        <div className={`relative flex-1 ${isDark ? 'bg-black text-white' : 'bg-slate-50 text-gray-900'} flex flex-col justify-between transition-colors duration-300 font-sans`}>
            {/* Fluid + 3D wireframe terrain grid scoped strictly to the small viewport hero height */}
            <FluidBackground isDark={isDark} className="absolute top-0 left-0 right-0 h-[100svh] z-0" />

            <div className="relative z-20 flex-1 flex flex-col">
                <Navbar transparent={true} />

                {/* Hero takes the initial small viewport height; animations and footer live cleanly below */}
                <section className="px-4 sm:px-6 md:px-10 lg:px-12 max-w-[1520px] mx-auto w-full min-h-[calc(100svh-76px)] flex flex-col items-center justify-center text-center py-8 sm:py-10">
                    <div className="max-w-3xl mx-auto flex flex-col items-center">
                        {/* Eyebrow / Kicker badge */}
                        <div
                            className="inline-flex items-center gap-1.5 sm:gap-2.5 px-3 sm:px-5 py-1 sm:py-1.5 rounded-full mb-5 w-fit border transition-all duration-300"
                            style={{
                                background: isDark ? "rgba(14, 165, 233, 0.08)" : "rgba(2, 132, 199, 0.08)",
                                borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(2, 132, 199, 0.25)",
                            }}
                        >
                            <span className={`w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full kicker-glow-dot ${isDark ? 'bg-cyan-400 text-cyan-400' : 'bg-blue-600 text-blue-600'}`} />
                            <span className={`text-[10px] sm:text-sm md:text-[15px] font-semibold tracking-wider uppercase ${isDark ? 'text-cyan-300' : 'text-blue-700'}`}>
                                Welcome to Samir Builds
                            </span>
                        </div>

                        {/* Main Headline - Next.js-style crisp tight typography */}
                        <h1 className={`text-[2.1rem] sm:text-[2.75rem] md:text-[3.1rem] lg:text-[3.25rem] font-bold tracking-[-0.045em] leading-[1.06] mb-5 text-center ${isDark ? 'text-white' : 'text-slate-950'}`}>
                            <span className="block">
                                Exploring Code, Design &amp;
                            </span>
                            <span className="block mt-1">
                                The Math Behind Tech.
                            </span>
                        </h1>

                        {/* Centered Paragraph */}
                        <p
                            className={`text-[15px] sm:text-base md:text-[17px] leading-relaxed font-normal mb-8 max-w-xl text-center ${
                                isDark ? 'text-zinc-400' : 'text-slate-600'
                            }`}
                        >
                            A space where I build projects, explore technology, and understand the ideas behind it. From software development and algorithms to the mathematics behind AI, I document my learning journey, experiments, and discoveries along the way.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <Link
                                to="/notes"
                                className={`btn-primary group inline-flex items-center gap-2 font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all duration-200 active:scale-[0.98] shadow-sm ${
                                    isDark
                                        ? 'bg-[#ededf1] hover:bg-white text-[#070708]'
                                        : 'bg-slate-900 hover:bg-black text-white'
                                }`}
                            >
                                <span>View Notes</span>
                                <span className="text-base group-hover:translate-x-0.5 transition-transform">→</span>
                            </Link>
                            <Link
                                to="/projects"
                                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-[0.98] shadow-sm ${
                                    isDark
                                        ? 'border border-white/30 bg-white/10 hover:bg-white/20 hover:border-white/50 text-white'
                                        : 'border border-slate-300 hover:border-slate-800 hover:bg-slate-100 text-slate-900'
                                }`}
                            >
                                <span>View Projects</span>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Animation Cards Grid Below on Normal Dark / Light Background */}
                <main className="px-4 sm:px-6 md:px-10 lg:px-12 pt-8 md:pt-12 pb-12 md:pb-16 max-w-[1520px] mx-auto w-full flex-1 flex flex-col justify-start">
                    <section className="w-full min-w-0">
                        <InteractiveMLPlayground embedded={true} />
                    </section>
                </main>
            </div>
        </div>
    )
}

export default Home
