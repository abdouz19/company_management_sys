import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSprints } from '../hooks/useSprints';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { SprintBadge } from '../components/SprintBadge';

export default function SprintListPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { sprints, loading, error } = useSprints(projectId!);

    const activeSprint = sprints.find(s => s.status === 'active');

    useEffect(() => {
        if (!loading && activeSprint) {
            navigate(`/projects/${projectId}/sprints/${activeSprint.id}`, { replace: true });
        }
    }, [loading, activeSprint, navigate, projectId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <LoadingSpinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    const closedSprints = sprints.filter(s => s.status === 'closed');

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Sprint Board</h1>

            <div className="glass rounded-2xl p-8 text-center">
                <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">No active sprint</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm">
                    A Founder or General Manager needs to create a sprint before tasks can be added.
                </p>
            </div>

            {closedSprints.length > 0 && (
                <div>
                    <h2 className="text-base font-semibold text-slate-600 dark:text-slate-400 mb-3">Past Sprints</h2>
                    <div className="space-y-2">
                        {closedSprints.map(sprint => (
                            <button
                                key={sprint.id}
                                onClick={() => navigate(`/projects/${projectId}/sprints/${sprint.id}`)}
                                className="w-full text-left glass rounded-xl px-4 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                                <span className="font-medium text-slate-700 dark:text-slate-200">{sprint.name}</span>
                                <div className="flex items-center gap-3 text-sm text-slate-400">
                                    <span>
                                        {new Date(sprint.startDate).toLocaleDateString()} – {new Date(sprint.endDate).toLocaleDateString()}
                                    </span>
                                    <SprintBadge status={sprint.status} />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
