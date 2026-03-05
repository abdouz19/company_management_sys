import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Sidebar() {
    const { user } = useAuth();

    const navItems = [
        { name: 'Departments', path: '/departments', icon: '🏢', roles: null },
        { name: 'Members', path: '/members', icon: '👥', roles: null },
        { name: 'Projects', path: '/projects', icon: '📁', roles: null },
        ...(user?.role === 'General Manager'
            ? [{ name: 'Insights', path: '/insights', icon: '📊', roles: ['General Manager'] }]
            : []),
    ];

    return (
        <div className="w-64 bg-white dark:bg-slate-950 min-h-screen text-slate-700 dark:text-slate-300 flex flex-col border-r border-slate-200 dark:border-slate-800/50 shadow-sm dark:shadow-2xl z-20 relative">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800/50 bg-white/80 dark:bg-slate-950/50 backdrop-blur-md sticky top-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <span className="text-white font-black text-sm tracking-tighter">DM</span>
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 tracking-tight leading-none">Deepminds</h1>
                        <p className="text-[0.65rem] font-bold text-slate-500 mt-1 uppercase tracking-widest hidden sm:block">Platform</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 mt-8 px-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center px-4 py-3.5 rounded-xl transition-all duration-300 group ${isActive
                                ? 'bg-blue-50 dark:bg-gradient-to-r dark:from-blue-600/20 dark:to-indigo-600/10 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-200 dark:border-blue-500/20 font-semibold'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent font-medium hover:pl-5'
                            }`
                        }
                    >
                        <span className={`mr-4 text-xl transition-transform duration-300 ${'group-hover:scale-110'}`}>{item.icon}</span>
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-6">
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-2xl p-4 shadow-lg">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">System Status</p>
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                        <span className="text-sm text-emerald-400 font-medium">All Systems Operational</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
