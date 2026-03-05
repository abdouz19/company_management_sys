import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState, useRef, useEffect } from 'react';

export function Header() {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleDarkMode } = useTheme();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="glass-header h-16 flex items-center justify-between px-8 z-20 w-full sticky top-0">
            <div className="flex items-center gap-4">
                <span className="text-slate-500 font-medium text-sm dark:text-slate-400">Welcome back, <span className="text-primary-600 dark:text-primary-400">{user?.name?.split(' ')[0]}</span></span>
                <button
                    onClick={toggleDarkMode}
                    className="p-2 w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    aria-label="Toggle dark mode"
                >
                    <span className="text-lg leading-none">{isDarkMode ? '🌞' : '🌙'}</span>
                </button>
            </div>

            <div className="relative" ref={menuRef}>
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-full p-1.5 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                    aria-expanded={isMenuOpen}
                    aria-haspopup="true"
                    aria-label="User menu"
                >
                    <div className="text-right hidden sm:block">
                        <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{user?.name}</div>
                        <div className="text-xs text-primary-600 dark:text-primary-400 font-medium">{user?.role}</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-primary-500/30 text-lg">
                        {user?.name.charAt(0).toUpperCase()}
                    </div>
                </button>

                {isMenuOpen && (
                    <div className="absolute right-0 mt-3 w-56 glass-panel rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50 sm:hidden bg-slate-50/50 dark:bg-slate-800/50 mb-1">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                            Sign out
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
