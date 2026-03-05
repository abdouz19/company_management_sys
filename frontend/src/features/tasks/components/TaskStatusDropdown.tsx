import { useRef, useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { type TaskStatus, MEMBER_STATUSES, TASK_STATUSES } from '../types/Task';

interface TaskStatusDropdownProps {
    taskId: string;
    currentStatus: TaskStatus;
    onStatusChange: (taskId: string, status: TaskStatus) => void;
    disabled?: boolean;
}

const STATUS_COLORS: Record<TaskStatus, string> = {
    'To-do': 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'In Review': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    'Done': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

export function TaskStatusDropdown({ taskId, currentStatus, onStatusChange, disabled }: TaskStatusDropdownProps) {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const isAdmin = user?.role === 'Founder' || user?.role === 'General Manager';
    const availableStatuses: TaskStatus[] = isAdmin ? TASK_STATUSES : MEMBER_STATUSES;

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (disabled) {
        return (
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[currentStatus]}`}>
                {currentStatus}
            </span>
        );
    }

    return (
        <div ref={ref} className="relative inline-block">
            <button
                onClick={() => setOpen(o => !o)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={`Status: ${currentStatus}`}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium cursor-pointer transition-opacity hover:opacity-80 ${STATUS_COLORS[currentStatus]}`}
            >
                {currentStatus}
                <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            {open && (
                <ul
                    role="listbox"
                    aria-label="Select status"
                    className="absolute z-20 top-full mt-1 left-0 min-w-[130px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg py-1 overflow-hidden"
                >
                    {availableStatuses.map(status => (
                        <li
                            key={status}
                            role="option"
                            aria-selected={status === currentStatus}
                            onClick={() => {
                                if (status !== currentStatus) onStatusChange(taskId, status);
                                setOpen(false);
                            }}
                            onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    if (status !== currentStatus) onStatusChange(taskId, status);
                                    setOpen(false);
                                }
                            }}
                            tabIndex={0}
                            className={`flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer transition-colors
                                ${status === currentStatus
                                    ? 'bg-slate-50 dark:bg-slate-700/50 font-semibold'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                                } text-slate-700 dark:text-slate-200`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                status === 'To-do' ? 'bg-slate-400' :
                                status === 'In Progress' ? 'bg-blue-500' :
                                status === 'In Review' ? 'bg-amber-500' : 'bg-emerald-500'
                            }`} />
                            {status}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
