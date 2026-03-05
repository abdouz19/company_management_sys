import { useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { CreateTaskModal } from '../../tasks/components/CreateTaskModal';
import { TaskCard } from '../../tasks/components/TaskCard';
import { SprintBadge } from '../components/SprintBadge';
import { SprintSelector } from '../components/SprintSelector';
import { ResourcesSection } from '../components/ResourcesSection';
import { useSprintTasks } from '../../tasks/hooks/useSprintTasks';
import { useTaskMutations } from '../../tasks/hooks/useTaskMutations';
import { useSprints } from '../hooks/useSprints';
import { useNavigate } from 'react-router-dom';

export default function SprintBoardPage() {
    const { projectId, sprintId } = useParams<{ projectId: string; sprintId: string }>();
    const navigate = useNavigate();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [departmentFilter, setDepartmentFilter] = useState<string>('');

    const { boardData, loading, error, refresh } = useSprintTasks(sprintId!, departmentFilter || undefined);
    const { sprints } = useSprints(projectId!);
    const { createTask, updateStatus, updateDetails } = useTaskMutations(refresh);

    const sprint = boardData?.sprint;
    const isClosed = sprint?.status === 'closed';

    const handleCreateTask = useCallback(async (title: string, description: string) => {
        const result = await createTask(sprintId!, { title, description });
        if (!result) throw new Error('Failed to create task');
    }, [createTask, sprintId]);

    const handleSprintChange = (selectedSprintId: string) => {
        navigate(`/projects/${projectId}/sprints/${selectedSprintId}`);
    };

    // Collect all unique departments from board for the filter
    const allDepartments = boardData?.departments ?? [];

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

    return (
        <div className="p-6 space-y-6">
            {/* Sprint Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                        {sprint?.name ?? 'Sprint Board'}
                    </h1>
                    {sprint && <SprintBadge status={sprint.status} />}
                    {sprint && (
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                            {new Date(sprint.startDate).toLocaleDateString()} –{' '}
                            {new Date(sprint.endDate).toLocaleDateString()}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <SprintSelector
                        sprints={sprints}
                        currentSprintId={sprintId!}
                        onChange={handleSprintChange}
                    />
                    {!isClosed && (
                        <Button onClick={() => setShowCreateModal(true)}>
                            + Add Task
                        </Button>
                    )}
                </div>
            </div>

            {/* Closed Sprint Banner */}
            {isClosed && (
                <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                    This sprint is closed. The board is read-only.
                </div>
            )}

            {/* Department Filter */}
            {allDepartments.length > 1 && (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Filter:</span>
                    <select
                        value={departmentFilter}
                        onChange={e => setDepartmentFilter(e.target.value)}
                        aria-label="Filter by department"
                        className="text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    >
                        <option value="">All Departments</option>
                        {allDepartments.map(dept => (
                            <option key={dept.departmentId} value={dept.departmentId}>
                                {dept.departmentName}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Department Groups */}
            {allDepartments.length === 0 ? (
                <div className="glass rounded-2xl p-12 text-center">
                    <p className="text-slate-500 dark:text-slate-400 text-lg mb-2">No tasks yet</p>
                    {!isClosed && (
                        <p className="text-slate-400 dark:text-slate-500 text-sm">
                            Click <strong>+ Add Task</strong> to create the first task in this sprint.
                        </p>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    {allDepartments.map(dept => (
                        <div key={dept.departmentId} className="glass rounded-2xl p-5">
                            <h2 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-primary-500 inline-block" />
                                {dept.departmentName}
                                <span className="ml-1 text-xs font-normal text-slate-400">
                                    ({dept.tasks.length} task{dept.tasks.length !== 1 ? 's' : ''})
                                </span>
                            </h2>

                            {dept.tasks.length === 0 ? (
                                <p className="text-sm text-slate-400 dark:text-slate-500 pl-4">
                                    No tasks in this department.
                                </p>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {dept.tasks.map(task => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            sprintClosed={isClosed}
                                            onStatusChange={updateStatus}
                                            onDetailsUpdate={updateDetails}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Resources Section */}
            {projectId && <ResourcesSection projectId={projectId} />}

            <CreateTaskModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSubmit={handleCreateTask}
            />
        </div>
    );
}
