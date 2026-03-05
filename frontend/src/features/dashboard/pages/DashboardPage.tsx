import { useAuth } from '../../../context/AuthContext';
import { MyProjectsWidget } from '../components/MyProjectsWidget';
import { FounderDashboard } from '../components/FounderDashboard';

export default function DashboardPage() {
    const { user } = useAuth();

    if (user?.role === 'Founder') {
        return (
            <div className="w-full">
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Project Dashboard</h1>
                    <p className="text-slate-500 font-medium mt-1 dark:text-slate-400">Welcome back, <span className="text-primary-600 dark:text-primary-400">{user.name}</span>.</p>
                </div>
                <FounderDashboard />
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Dashboard overview</h1>
                <p className="text-slate-500 font-medium mt-1 dark:text-slate-400">Welcome back, <span className="text-primary-600 dark:text-primary-400">{user?.name}</span>. Here is what's happening.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <div className="lg:col-span-2">
                    <MyProjectsWidget />
                </div>

                <div className="lg:col-span-1 space-y-6 lg:space-y-8">
                    {/* Quick Stats Widget */}
                    <div className="glass-panel rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">At a Glance</h3>
                            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg text-primary-600 dark:text-primary-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex flex-col gap-1 p-4 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Your Role</span>
                                <span className="text-lg font-bold text-slate-900 dark:text-white">{user?.role}</span>
                            </div>
                            <div className="flex flex-col gap-1 p-4 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</span>
                                <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    Active Employee
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
