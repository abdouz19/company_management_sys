import type { Sprint } from '../types/Sprint';

interface SprintSelectorProps {
    sprints: Sprint[];
    currentSprintId: string;
    onChange: (sprintId: string) => void;
}

export function SprintSelector({ sprints, currentSprintId, onChange }: SprintSelectorProps) {
    if (sprints.length <= 1) return null;

    return (
        <select
            value={currentSprintId}
            onChange={e => onChange(e.target.value)}
            aria-label="Select sprint"
            className="text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
        >
            {sprints.map(sprint => (
                <option key={sprint.id} value={sprint.id}>
                    {sprint.name}
                    {sprint.status === 'active' ? ' (Active)' : ` – ${new Date(sprint.endDate).toLocaleDateString()}`}
                </option>
            ))}
        </select>
    );
}
