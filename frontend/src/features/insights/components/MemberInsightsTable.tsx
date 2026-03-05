import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { VentureLeadBadge } from '../../projects/components/VentureLeadBadge';
import type { MemberInsightRow } from '../types/Insights';

interface MemberInsightsTableProps {
    rows: MemberInsightRow[];
    loading: boolean;
}

const roleChip: Record<string, string> = {
    'Founder': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    'General Manager': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    'Worker': 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
};

function getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function MemberInsightsTable({ rows, loading }: MemberInsightsTableProps) {
    if (loading) {
        return <div className="py-16"><LoadingSpinner /></div>;
    }

    if (rows.length === 0) {
        return (
            <div className="py-16 text-center">
                <p className="text-slate-400 dark:text-slate-500 text-sm">No members found matching your filters.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700">
                        <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-12">#</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Member</th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden sm:table-cell">Department</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Done</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">In Progress</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rate</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {rows.map(row => (
                        <tr key={row.userId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            {/* Rank */}
                            <td className="py-3 px-4">
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">#{row.rank}</span>
                            </td>

                            {/* Member info */}
                            <td className="py-3 px-4">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                        {getInitials(row.name)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="font-semibold text-slate-900 dark:text-white">{row.name}</span>
                                            {row.isVentureLead && <VentureLeadBadge />}
                                        </div>
                                        <span className={`mt-0.5 inline-block text-xs font-medium px-1.5 py-0.5 rounded ${roleChip[row.role] ?? roleChip['Worker']}`}>
                                            {row.role}
                                        </span>
                                    </div>
                                </div>
                            </td>

                            {/* Department */}
                            <td className="py-3 px-4 hidden sm:table-cell">
                                <span className="text-slate-600 dark:text-slate-400">
                                    {row.departmentName ?? '—'}
                                </span>
                            </td>

                            {/* Tasks done */}
                            <td className="py-3 px-4 text-right">
                                <span className="font-semibold text-slate-900 dark:text-white">{row.tasksCompleted}</span>
                                <span className="text-slate-400 dark:text-slate-500 ml-0.5">/{row.totalTasks}</span>
                            </td>

                            {/* In Progress */}
                            <td className="py-3 px-4 text-right hidden md:table-cell text-slate-600 dark:text-slate-400">
                                {row.tasksInProgress}
                            </td>

                            {/* Completion rate */}
                            <td className="py-3 px-4 text-right">
                                <span className={`font-semibold ${row.completionRate === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                                    {row.completionRate}%
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
