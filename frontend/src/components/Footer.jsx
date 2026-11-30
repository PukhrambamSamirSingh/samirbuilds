import { Link } from 'react-router-dom'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { useTheme } from '../context/ThemeContext'
import BrandLogo from './BrandLogo'

const Footer = () => {
    const { theme } = useTheme()
    const dark = theme === 'dark'

    return (
        <footer className={`relative z-10 w-full border-t py-5 md:py-6 text-sm transition-colors duration-300 ${dark ? 'bg-black border-zinc-900 text-gray-400' : 'bg-slate-50 border-slate-200 text-gray-600'}`}>
            <div className='max-w-[1520px] mx-auto w-full px-4 sm:px-6 md:px-10 lg:px-12 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left'>
                <div className='flex flex-col items-center md:items-start'>
                    <Link
                        to="/"
                        className="inline-flex items-center transition-opacity duration-200 hover:opacity-90 cursor-pointer"
                        title="Samir Builds Home"
                        aria-label="Samir Builds Home"
                    >
                        <BrandLogo isDark={dark} size="sm" />
                    </Link>
                    <p className={`text-xs mt-1.5 ${dark ? 'text-zinc-400' : 'text-gray-600'}`}>
                        Sharing ideas, projects, and insights.
                    </p>
                </div>
                <div className='flex items-center gap-2.5 my-1.5 md:my-0'>
                    <a
                        href="https://github.com/PukhrambamSamirSingh"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                            dark
                                ? 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 hover:bg-zinc-800'
                                : 'bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 shadow-xs'
                        }`}
                        title="GitHub Profile"
                    >
                        <FaGithub className={`text-base ${dark ? 'text-white' : 'text-slate-900'}`} />
                        <span>GitHub</span>
                    </a>
                    <a
                        href="https://www.linkedin.com/in/samir-singh-6576bb251/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                            dark
                                ? 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 hover:bg-zinc-800'
                                : 'bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 shadow-xs'
                        }`}
                        title="LinkedIn Profile"
                    >
                        <FaLinkedin className='text-base text-blue-400' />
                        <span>LinkedIn</span>
                    </a>
                </div>
                <div className={`text-xs ${dark ? 'text-zinc-500' : 'text-gray-500'}`}>
                    © {new Date().getFullYear()}{' '}
                    <span className={`font-medium ${dark ? 'text-zinc-400' : 'text-gray-700'}`}>
                        Samir Builds
                    </span>
                    . All rights reserved.
                </div>
            </div>
        </footer>
    )
}

export default Footer
