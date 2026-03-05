import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useProjectDetail } from '../hooks/useProjectDetail';
import { ProjectService } from '../services/ProjectService';
import { MemberRow } from '../components/MemberRow';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';

const statusLabel: Record<string, string> = {
    planning: 'Planning',
    active: 'Active',
    completed: 'Completed',
};

const statusColour: Record<string, string> = {
    planning: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
    active: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
    completed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
};

export default function ProjectDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const { detail, loading, error, refresh } = useProjectDetail(id ?? '');
    const [actionError, setActionError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const isGM = user?.role === 'General Manager';

    async function handleAssign(ventureleadId: string) {
        if (!id) return;
        setActionLoading(true);
        setActionError(null);
        try {
            await ProjectService.assignVentureLead(id, ventureleadId);
            refresh();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to assign Venture Lead';
            setActionError(msg);
        } finally {
            setActionLoading(false);
        }
    }

    async function handleRemove() {
        if (!id) return;
        setActionLoading(true);
        setActionError(null);
        try {
            await ProjectService.removeVentureLead(id);
            refresh();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to remove Venture Lead';
            setActionError(msg);
        } finally {
            setActionLoading(false);
        }
    }

    return (
        <div className="w-full max-w-3xl">
            {/* Breadcrumb */}
            <div className="mb-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Link to="/projects" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    Projects
                </Link>
                <span>/</span>
                <span className="text-slate-700 dark:text-slate-200 font-medium">
                    {detail?.name ?? 'Project Detail'}
                </span>
            </div>

            {loading && (
                <div className="py-12">
                    <LoadingSpinner />
                </div>
            )}

            {error && <ErrorAlert message={error} />}

            {detail && !loading && (
                <>
                    {/* Header */}
                    <div className="glass-panel rounded-2xl p-6 mb-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                    {detail.name}
                                </h1>
                                {detail.description && (
                                    <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">{detail.description}</p>
                                )}
                            </div>
                            <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${statusColour[detail.status]}`}>
                                {statusLabel[detail.status]}
                            </span>
                        </div>

                        {/* Venture Lead summary */}
                        {detail.ventureleadId && (
                            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                                    Venture Lead
                                </p>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {detail.members.find(m => m.userId === detail.ventureleadId)?.name ?? '—'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Action error */}
                    {actionError && <ErrorAlert message={actionError} />}

                    {/* Member list */}
                    <div className="glass-panel rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                Members
                                <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                                    ({detail.members.length})
                                </span>
                            </h2>
                            {actionLoading && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">Saving…</span>
                            )}
                        </div>

                        {detail.members.length === 0 ? (
                            <div className="py-10 text-center">
                                <p className="text-slate-400 dark:text-slate-500 text-sm">
                                    No members assigned to this project.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {detail.members.map(member => (
                                    <MemberRow
                                        key={member.userId}
                                        member={member}
                                        isGM={isGM}
                                        onAssign={handleAssign}
                                        onRemove={handleRemove}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
