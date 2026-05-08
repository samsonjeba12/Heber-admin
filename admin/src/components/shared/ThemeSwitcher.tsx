import { toggleThemeMode } from "@/features/adminSettings/settingsSlice"
import type { RootState } from "@/lib/store"
import { useDispatch, useSelector } from "react-redux"
import { useEffect, useState } from "react"

export default function ThemeSwitcher() {
    const theme = useSelector((state: RootState) => state.settings.theme_mode)
    const dispatch = useDispatch()
    const [isMounted, setIsMounted] = useState(false)

    // Avoid hydration mismatch by waiting for component to mount
    useEffect(() => {
        setIsMounted(true)
    }, [])

    if (!isMounted) {
        return (
            <div className="w-14 h-8 rounded-full bg-gray-200 animate-pulse"></div>
        )
    }

    return (
        <button
            onClick={() => dispatch(toggleThemeMode())}
            className={`
                relative inline-flex items-center justify-center 
                w-14 h-8 rounded-full transition-all duration-300 ease-in-out
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer
                ${theme === 'dark'
                    ? 'bg-slate-700 hover:bg-slate-600'
                    : 'bg-amber-400 hover:bg-amber-300'
                }
            `}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            <div className="absolute inset-0 rounded-full overflow-hidden">
                <div className={`
                    absolute inset-0 bg-gradient-to-r from-amber-300 to-amber-500 
                    transition-opacity duration-300 ease-in-out
                    ${theme === 'dark' ? 'opacity-0' : 'opacity-100'}
                `}></div>
                <div className={`
                    absolute inset-0 bg-gradient-to-r from-blue-800 to-slate-800
                    transition-opacity duration-300 ease-in-out
                    ${theme === 'dark' ? 'opacity-100' : 'opacity-0'}
                `}></div>
            </div>

            <div className={`
                absolute left-1 top-1 w-6 h-6 rounded-full bg-white shadow-md
                flex items-center justify-center transition-transform duration-300 ease-in-out
                ${theme === 'dark' ? 'transform translate-x-6' : ''}
            `}>
                {theme === 'dark' ? (
                    <svg className="w-4 h-4 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                ) : (
                    <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                )}
            </div>

            {/* Optional: Display current theme text for screen readers */}
            <span className="sr-only">
                Current mode: {theme}, click to switch to {theme === 'dark' ? 'light' : 'dark'} mode
            </span>
        </button>
    )
}