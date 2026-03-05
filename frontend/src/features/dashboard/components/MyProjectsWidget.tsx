import { useEffect } from 'react';
import { useProjects } from '../../projects/hooks/useProjects';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

export function MyProjectsWidget() {
    // Only fetch projects that are active or planning
    const { projects, loading, error, refresh } = useProjects();
    const { user } = useAuth();

    // Polling every 5 seconds for real-time progress updates
    useEffect(() => {
        const interval = setInterval(() => {
            refresh();
        }, 5000);

        return () => clearInterval(interval);
    }, [refresh]);

    if (loading && projects.length === 0) {
        return <div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>;
    }

    if (error) {
        return (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                <p>Failed to load your projects: {error}</p>
            </div>
        );
    }

    // Filter projects for the current user and only show active ones
    const myActiveProjects = projects.filter((p) =>
        p.status !== 'completed' &&
        (user?.role !== 'Worker' || p.memberIds.includes(user?.userId || ''))
    ).slice(0, 5); // Show up to 5 on the widget

    return (
        <div className="glass-panel rounded-2xl overflow-hidden shadow-xl shadow-slate-200/40 dark:shadow-none">
            <div className="px-6 py-5 border-b border-slate-200/60 dark:border-slate-700/50 flex justify-between items-center bg-white/40 dark:bg-slate-800/40">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg text-indigo-600 dark:text-indigo-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Assignments</h3>
                </div>
                <Link to="/projects" className="group flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 rounded-lg">
                    View all <span className="group-hover:translate-x-0.5 transition-transform">&rarr;</span>
                </Link>
            </div>

            <div className="p-6 max-h-[500px] overflow-y-auto no-scrollbar">
                {myActiveProjects.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 font-medium">You have no active projects at the moment.</p>
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {myActiveProjects.map((project) => (
                            <li key={project.id} className="group p-4 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/50 hover:border-primary-200 dark:hover:border-primary-800/50 hover:shadow-md transition-all duration-300">
                                <div className="flex justify-between items-center mb-3">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate pr-4 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{project.name}</p>
                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${project.progress < 30 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : project.progress < 70 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>{project.progress}%</span>
                                </div>
                                <div className="w-full bg-slate-200/80 dark:bg-slate-700/80 rounded-full h-2 mt-3 overflow-hidden shadow-inner">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${project.progress < 30 ? 'bg-gradient-to-r from-red-500 to-rose-400' : project.progress < 70 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-gradient-to-r from-emerald-500 to-teal-400'}`}
                                        style={{ width: `${project.progress}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
