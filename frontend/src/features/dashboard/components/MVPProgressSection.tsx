import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import type { MVPProgressData } from '../types/Dashboard';

interface MVPProgressSectionProps {
    data: MVPProgressData | null;
    loading: boolean;
}

export function MVPProgressSection({ data, loading }: MVPProgressSectionProps) {
    return (
        <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">MVP Progress</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Task completion across all sprints by department
                    </p>
                </div>
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                </div>
            </div>

            {loading && <div className="py-8"><LoadingSpinner /></div>}

            {!loading && data === null && (
                <div className="py-8 text-center">
                    <p className="text-slate-400 dark:text-slate-500 text-sm">No project assigned.</p>
                </div>
            )}

            {!loading && data !== null && data.departments.length === 0 && (
                <div className="py-8 text-center">
                    <p className="text-slate-400 dark:text-slate-500 text-sm">No tasks found across any sprint.</p>
                </div>
            )}

            {!loading && data !== null && data.departments.length > 0 && (
                <div className="space-y-5">
                    {data.departments.map(dept => (
                        <div key={dept.departmentId}>
                            <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        {dept.departmentName}
                                    </span>
                                    {dept.isComplete && (
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                                            ✓ Complete
                                        </span>
                                    )}
                                    {dept.totalTasks === 0 && (
                                        <span className="text-xs text-slate-400 dark:text-slate-500 italic">Not started</span>
                                    )}
                                </div>
                                <div className="text-right">
                                    <span className="text-sm font-bold text-slate-900 dark:text-white">{dept.completionPercent}%</span>
                                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5">
                                        {dept.doneTasks}/{dept.totalTasks} tasks
                                    </span>
                                </div>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full transition-all duration-500 ${dept.isComplete ? 'bg-emerald-500' : 'bg-blue-500'}`}
                                    style={{ width: `${dept.completionPercent}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
