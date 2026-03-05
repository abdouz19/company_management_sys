import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import type { Task, TaskStatus, UpdateTaskPayload } from '../types/Task';
import { TaskStatusDropdown } from './TaskStatusDropdown';
import { EditTaskModal } from './EditTaskModal';

interface TaskCardProps {
    task: Task;
    sprintClosed: boolean;
    onStatusChange: (taskId: string, status: TaskStatus) => Promise<Task | null>;
    onDetailsUpdate: (taskId: string, payload: UpdateTaskPayload) => Promise<Task | null>;
}

export function TaskCard({ task, sprintClosed, onStatusChange, onDetailsUpdate }: TaskCardProps) {
    const { user } = useAuth();
    const [showEditModal, setShowEditModal] = useState(false);

    const isDone = task.status === 'Done';
    const isCreator = user?.userId === task.createdBy;
    const canEdit = isCreator && !isDone && !sprintClosed;

    const handleEditSubmit = async (title: string, description: string) => {
        const result = await onDetailsUpdate(task.id, { title, description });
        if (!result) throw new Error('Failed to update task');
    };

    return (
        <>
            <div
                className={`rounded-xl border p-4 flex flex-col gap-2 transition-all duration-200 ${
                    isDone
                        ? 'bg-slate-50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-700/30 opacity-70'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md'
                }`}
            >
                {/* Title row */}
                <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-medium leading-snug flex-1 ${
                        isDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'
                    }`}>
                        {task.title}
                    </p>
                    {canEdit && (
                        <button
                            onClick={() => setShowEditModal(true)}
                            aria-label="Edit task"
                            className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-0.5 rounded"
                        >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path
                                    d="M11.5 2.5a2.121 2.121 0 0 1 3 3L5 15H2v-3L11.5 2.5z"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>
                    )}
                    {isDone && (
                        <span aria-label="Task locked" className="flex-shrink-0 text-slate-300 dark:text-slate-600">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                        </span>
                    )}
                </div>

                {/* Creator */}
                <p className="text-xs text-slate-400 dark:text-slate-500">{task.createdByName}</p>

                {/* Status */}
                <div className="mt-1">
                    {isDone ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                            Done
                        </span>
                    ) : (
                        <TaskStatusDropdown
                            taskId={task.id}
                            currentStatus={task.status}
                            onStatusChange={onStatusChange}
                            disabled={sprintClosed}
                        />
                    )}
                </div>
            </div>

            {showEditModal && (
                <EditTaskModal
                    isOpen={showEditModal}
                    onClose={() => setShowEditModal(false)}
                    task={task}
                    onSubmit={handleEditSubmit}
                />
            )}
        </>
    );
}
