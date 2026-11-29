import { useEffect, useRef, useState } from 'react'
import Navbar from '../components/Navbar'
import ParticleBackground from '../components/ParticleBackground'
import { useTheme } from '../context/ThemeContext'

import samirOriginalImg from '../assets/samir_original.jpg'
import codeWithHarryImg from '../assets/codewithharry.jpg'
import threeBlueOneBrownImg from '../assets/threeblueonebrown.jpg'
import welchLabsImg from '../assets/welchlabs.jpg'
import karpathyImg from '../assets/karpathy.jpg'
import visualAIImg from '../assets/visualai.jpg'

import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { FiExternalLink, FiCode } from 'react-icons/fi'

const resources = [
    {
        name: '3Blue1Brown',
        description: 'Visual intuition for linear algebra, calculus, and neural networks.',
        url: 'https://www.youtube.com/@3blue1brown',
        image: threeBlueOneBrownImg
    },
    {
        name: 'Welch Labs',
        description: 'Visual explanations of mathematical concepts and machine learning.',
        url: 'https://www.youtube.com/@welchlabs',
        image: welchLabsImg
    },
    {
        name: 'Andrej Karpathy',
        description: 'Neural networks, backpropagation, Transformers, and building AI from scratch.',
        url: 'https://www.youtube.com/@AndrejKarpathy',
        image: karpathyImg
    },
    {
        name: 'Visual AI',
        description: 'Visual explanations, animations, and intuitive guides for Artificial Intelligence & Data Science.',
        url: 'https://www.youtube.com/@VisualAIOfficial',
        image: visualAIImg
    },
    {
        name: 'CodeWithHarry',
        description: 'Web development, programming fundamentals, and practical coding.',
        url: 'https://www.youtube.com/@CodeWithHarry',
        image: codeWithHarryImg
    }
]

const skills = [
    'React.js',
    'JavaScript',
    'Python',
    'FastAPI',
    'Neural Networks',
    'Transformers',
    'Vector Embeddings',
    'Self-Attention',
    'TailwindCSS',
    'etc.'
]

// 64x64 mask containing 1px major grid lines + 8x8 (8px) sub-grid lines
const buildGridMaskUri = (subOpacity) =>
    `url("data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path d="M0.5 0V64 M0 0.5H64" stroke="black" stroke-width="1" fill="none"/><path d="M8.5 0V64 M16.5 0V64 M24.5 0V64 M32.5 0V64 M40.5 0V64 M48.5 0V64 M56.5 0V64 M0 8.5H64 M0 16.5H64 M0 24.5H64 M0 32.5H64 M0 40.5H64 M0 48.5H64 M0 56.5H64" stroke="black" stroke-opacity="${subOpacity}" stroke-width="1" fill="none"/></svg>`
    )}")`

const ABOUT_GRID_MASK_LIGHT_URI = buildGridMaskUri('0.34')
const ABOUT_GRID_MASK_DARK_URI = buildGridMaskUri('0.42')

const About = () => {
    const { theme } = useTheme()
    const isDark = theme === 'dark'
    const rootRef = useRef(null)
    const authorSectionRef = useRef(null)
    const [backdropHeight, setBackdropHeight] = useState(null)

    useEffect(() => {
        const updateHeight = () => {
            if (!rootRef.current || !authorSectionRef.current) return
            const rootTop = rootRef.current.getBoundingClientRect().top
            const authorBottom = authorSectionRef.current.getBoundingClientRect().bottom
            setBackdropHeight(Math.max(0, Math.ceil(authorBottom - rootTop + 24)))
        }

        updateHeight()
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeight) : null
        if (observer && authorSectionRef.current) {
            observer.observe(authorSectionRef.current)
        }
        window.addEventListener('resize', updateHeight, { passive: true })
        return () => {
            observer?.disconnect()
            window.removeEventListener('resize', updateHeight)
        }
    }, [])

    return (
        <div
            ref={rootRef}
            className={`relative min-h-screen ${isDark ? 'bg-black text-white' : 'bg-slate-50 text-gray-900'} flex flex-col justify-between transition-colors duration-300 font-sans`}
        >
            {/* 3D particle flow behind Navbar and Author Section */}
            <ParticleBackground
                isDark={isDark}
                className='absolute top-0 left-0 right-0 z-0'
                style={{ height: backdropHeight ? `${backdropHeight}px` : '100vh' }}
            />

            {/* Mild nested grid (64px outer boxes each containing 8x8 8px sub-grids) in soft bluish, yellowish & orangish tones */}
            <div
                aria-hidden='true'
                className='pointer-events-none absolute top-0 left-0 right-0 z-[1]'
                style={{
                    height: backdropHeight ? `${backdropHeight}px` : '100vh',
                    maskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 1) 60%, rgba(0, 0, 0, 0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 1) 60%, rgba(0, 0, 0, 0) 100%)',
                }}
            >
                <div
                    className='w-full h-full'
                    style={{
                        backgroundImage: isDark
                            ? 'linear-gradient(118deg, rgba(125, 182, 246, 0.20) 0%, rgba(246, 212, 102, 0.185) 32%, rgba(246, 154, 92, 0.195) 64%, rgba(104, 194, 242, 0.20) 100%)'
                            : 'linear-gradient(118deg, rgba(37, 99, 235, 0.14) 0%, rgba(202, 138, 4, 0.13) 32%, rgba(234, 88, 12, 0.13) 64%, rgba(2, 132, 199, 0.14) 100%)',
                        maskImage: isDark ? ABOUT_GRID_MASK_DARK_URI : ABOUT_GRID_MASK_LIGHT_URI,
                        WebkitMaskImage: isDark ? ABOUT_GRID_MASK_DARK_URI : ABOUT_GRID_MASK_LIGHT_URI,
                        maskSize: '64px 64px',
                        WebkitMaskSize: '64px 64px',
                        maskRepeat: 'repeat',
                        WebkitMaskRepeat: 'repeat',
                    }}
                />
            </div>

            <div className='relative z-10'>
                <Navbar transparent={true} />

                <main className='max-w-[1520px] mx-auto w-full px-4 sm:px-6 md:px-10 lg:px-12 pt-6 md:pt-10 pb-8 md:pb-14 flex flex-col gap-10'>
                    {/* Author Section */}
                    <section
                        ref={authorSectionRef}
                        className={`transition-all duration-300 p-2 sm:p-6 md:p-8 flex flex-col gap-8 rounded-none border-0 border-none shadow-none bg-transparent ${isDark
                            ? 'text-white'
                            : 'text-gray-900'
                        }`}>
                        {/* Centered Header: "Building Understanding" & "Learning one concept at a time" */}
                        <div className='flex flex-col items-center text-center'>
                            <p
                                className={`font-serif italic text-base sm:text-lg tracking-wide mb-1 ${isDark ? 'text-blue-300/90' : 'text-blue-600/90'
                                    }`}
                            >
                                Learning one concept at a time
                            </p>
                            <h1
                                className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'
                                    }`}
                            >
                                Building Understanding
                            </h1>
                            <div
                                className={`w-24 sm:w-32 h-[2.5px] mt-3 rounded-full ${isDark
                                    ? 'bg-gradient-to-r from-transparent via-cyan-400 to-transparent'
                                    : 'bg-gradient-to-r from-transparent via-blue-500 to-transparent'
                                    }`}
                            />
                        </div>

                        {/* Author Body: Left Circular Portrait & Right Bio Paragraphs */}
                        <div className='grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start pt-2'>
                            {/* Left Column: Circular Avatar & Label (4 cols on md) */}
                            <div className='md:col-span-4 flex flex-col items-center text-center'>
                                {/* Round profile image with drag & copy protections */}
                                <div
                                    onContextMenu={(e) => e.preventDefault()}
                                    className={`relative w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full overflow-hidden p-1 shadow-2xl transition-all duration-300 select-none group ${isDark
                                        ? 'ring-4 ring-blue-500/25 bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 shadow-blue-950/70'
                                        : 'ring-4 ring-blue-500/20 bg-gradient-to-tr from-blue-500 via-indigo-400 to-purple-500 shadow-slate-900/10'
                                        }`}
                                >
                                    <img
                                        src={samirOriginalImg}
                                        alt='Samir Singh'
                                        draggable={false}
                                        onContextMenu={(e) => e.preventDefault()}
                                        className='w-full h-full rounded-full object-cover object-[51%_38%] scale-[1.6] origin-[51%_38%] transition-transform duration-500 group-hover:scale-[1.72] pointer-events-none select-none'
                                        style={{
                                            WebkitUserSelect: 'none',
                                            userSelect: 'none',
                                            WebkitTouchCallout: 'none',
                                        }}
                                    />
                                </div>

                                {/* Author Name & Title */}
                                <h2
                                    className={`mt-4 font-bold text-xl sm:text-2xl tracking-tight ${isDark ? 'text-white' : 'text-gray-900'
                                        }`}
                                >
                                    Samir Singh
                                </h2>
                                <p
                                    className={`text-sm font-medium mt-0.5 ${isDark ? 'text-blue-300' : 'text-blue-600'
                                        }`}
                                >
                                    Developer
                                </p>

                                    {/* Social Links */}
                                    <div className='flex items-center gap-2.5 mt-4'>
                                        <a
                                            href='https://github.com/PukhrambamSamirSingh'
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all shadow-sm ${isDark
                                                ? 'bg-gray-900/80 border-gray-800 text-gray-200 hover:text-white hover:border-blue-500/60'
                                                : 'bg-white border-gray-200 text-gray-700 hover:text-gray-900 hover:border-blue-400'
                                                }`}
                                            title='GitHub Profile'
                                        >
                                            <FaGithub className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`} />
                                            <span>GitHub</span>
                                        </a>
                                        <a
                                            href='https://www.linkedin.com/in/samir-singh-6576bb251/'
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all shadow-sm ${isDark
                                                ? 'bg-gray-900/80 border-gray-800 text-gray-200 hover:text-white hover:border-blue-500/60'
                                                : 'bg-white border-gray-200 text-gray-700 hover:text-gray-900 hover:border-blue-400'
                                                }`}
                                            title='LinkedIn Profile'
                                        >
                                            <FaLinkedin className='text-sm text-blue-500' />
                                            <span>LinkedIn</span>
                                        </a>
                                    </div>
                                </div>

                                {/* Right Column: Story & Narrative (8 cols on md) */}
                                <div className='md:col-span-8 flex flex-col gap-4'>
                                    <div
                                        className={`space-y-4 text-sm sm:text-base leading-relaxed ${isDark ? 'text-gray-300/90' : 'text-gray-700'
                                            }`}
                                    >
                                        <h2 className={`text-xl sm:text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                            A little about me
                                        </h2>
                                        <p>
                                            I'm <strong className={isDark ? 'text-white font-semibold' : 'text-gray-900 font-semibold'}>Samir Singh</strong>, a developer who enjoys learning by building things and understanding how they work behind the scenes.
                                        </p>
                                        <p>
                                            My learning process isn't always straightforward. Sometimes I come across concepts that are difficult to understand, especially when studying topics like neural networks, Transformers, or the mathematics behind machine learning. When that happens, I don't like moving on until I have a reasonable understanding of the idea. I look for different ways to understand it.
                                        </p>
                                        <p>
                                            I often start with YouTube tutorials and lectures. If a topic is still confusing, I go through the video transcript and use ChatGPT to break it down into smaller parts, explain the ideas step by step, and create diagrams or examples that make the process easier to follow. I ask questions, revisit explanations, work through small examples, and keep going until the pieces start to make sense.
                                        </p>
                                        <p>
                                            I enjoy this process because it allows me to learn at my own pace. Whether I'm working on web development concepts or exploring Python, neural networks, and Transformers, I try to understand not just the final result, but the reasoning behind it.
                                        </p>
                                        <p>
                                            I also use AI tools like ChatGPT and Gemini as part of my creative workflow. While building this website, I've used them to explore layout ideas, improve page structure, refine design details, and turn rough ideas into a more polished experience.
                                        </p>
                                        <p>
                                            I'm still learning and discovering new things. That's what I enjoy the most.
                                        </p>
                                    </div>

                                    {/* Tech & Focus Areas */}
                                    <div className='pt-2'>
                                        <p
                                            className={`text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${isDark ? 'text-blue-300/80' : 'text-blue-700/80'
                                                }`}
                                        >
                                            <FiCode className={isDark ? 'text-cyan-400' : 'text-blue-600'} />
                                            <span>Skills & Focus Areas</span>
                                        </p>
                                        <div className='flex flex-wrap gap-2'>
                                            {skills.map((skill, i) => (
                                                <span
                                                    key={i}
                                                    className={`px-2.5 py-1 text-xs rounded-lg border transition-all ${isDark
                                                        ? 'bg-blue-950/40 border-blue-800/40 text-blue-200 hover:border-blue-500/60 hover:text-white'
                                                        : 'bg-blue-50/70 border-blue-200/80 text-blue-900 hover:bg-blue-100/80'
                                                        }`}
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Quote / Tagline */}
                                    <div
                                        className={`mt-2 pt-4 border-t ${isDark ? 'border-gray-800/80' : 'border-gray-200'
                                            }`}
                                    >
                                        <p
                                            className={`text-xs sm:text-sm font-serif italic pl-3 border-l-2 ${isDark
                                                ? 'text-blue-200/80 border-cyan-400/80'
                                                : 'text-blue-800/80 border-blue-500'
                                                }`}
                                        >
                                            "Always learning. Always building. Always curious."
                                        </p>
                                    </div>
                                </div>
                            </div>
                    </section>

                    {/* Card 2: Learning Resources Followed */}
                    <section
                        className={`p-2 sm:p-6 md:p-8 transition-all duration-300 rounded-none border-0 border-none shadow-none bg-transparent ${isDark
                            ? 'text-white'
                            : 'text-gray-900'
                        }`}>
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1'>
                            <h2
                                className={`text-2xl sm:text-3xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'
                                    }`}
                            >
                                Learning Resources I Follow
                            </h2>
                            <span
                                className={`text-xs px-3 py-1 rounded-full font-medium w-fit border ${isDark
                                    ? 'bg-blue-950 border-blue-800/50 text-blue-300'
                                    : 'bg-blue-50 border-blue-200 text-blue-800'
                                    }`}
                            >
                                Curated Influences
                            </span>
                        </div>
                        <p
                            className={`text-xs sm:text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                        >
                            Creators and educators whose intuitive visual explanations support my learning journey.
                        </p>

                        <div
                            className={`divide-y flex flex-col ${isDark ? 'divide-gray-800/80' : 'divide-gray-200'
                                }`}
                        >
                            {resources.map((item, idx) => (
                                <div
                                    key={idx}
                                    className={`py-5 flex items-start gap-4 sm:gap-5 ${idx === 0 ? 'pt-2' : ''
                                        } ${idx === resources.length - 1 ? 'pb-2' : ''} group`}
                                >
                                    {/* Creator Thumbnail */}
                                    <div className='relative flex-shrink-0'>
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border shadow-sm transition-transform duration-300 group-hover:scale-105 ${isDark
                                                ? 'border-gray-800 bg-gray-900'
                                                : 'border-gray-200 bg-gray-100'
                                                }`}
                                        />
                                    </div>

                                    {/* Creator Details */}
                                    <div className='flex flex-col gap-1 min-w-0 flex-1'>
                                        <a
                                            href={item.url}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className={`font-bold text-base sm:text-lg transition-colors inline-flex items-center gap-1.5 w-fit ${isDark
                                                ? 'text-white hover:text-cyan-400'
                                                : 'text-gray-900 hover:text-blue-600'
                                                }`}
                                        >
                                            <span>{item.name}</span>
                                            <FiExternalLink
                                                className={`text-xs opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all ${isDark ? 'text-blue-400' : 'text-blue-600'
                                                    }`}
                                            />
                                        </a>
                                        <p
                                            className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-gray-300/80' : 'text-gray-600'
                                                }`}
                                        >
                                            {item.description}
                                        </p>
                                        <a
                                            href={item.url}
                                            target='_blank'
                                            rel='noopener noreferrer'
                                            className={`inline-flex items-center gap-1 text-xs underline underline-offset-2 w-fit mt-0.5 transition-colors ${isDark
                                                ? 'text-blue-400/90 hover:text-cyan-300'
                                                : 'text-blue-600 hover:text-blue-800'
                                                }`}
                                        >
                                            <span>Visit YouTube channel</span>
                                            <span className='text-xs'>↗</span>
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    )
}

export default About
