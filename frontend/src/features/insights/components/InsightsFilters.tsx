interface FilterOption {
    id: string;
    name: string;
}

interface InsightsFiltersProps {
    projects: FilterOption[];
    departments: FilterOption[];
    selectedProjectId: string;
    selectedDepartmentId: string;
    onProjectChange: (id: string) => void;
    onDepartmentChange: (id: string) => void;
}

const selectClass =
    'text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30 min-w-[160px]';

export function InsightsFilters({
    projects,
    departments,
    selectedProjectId,
    selectedDepartmentId,
    onProjectChange,
    onDepartmentChange,
}: InsightsFiltersProps) {
    return (
        <div className="flex flex-wrap gap-3 items-center">
            <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Project</span>
                <select
                    value={selectedProjectId}
                    onChange={e => onProjectChange(e.target.value)}
                    className={selectClass}
                    aria-label="Filter by project"
                >
                    <option value="">All Projects</option>
                    {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Department</span>
                <select
                    value={selectedDepartmentId}
                    onChange={e => onDepartmentChange(e.target.value)}
                    className={selectClass}
                    aria-label="Filter by department"
                >
                    <option value="">All Departments</option>
                    {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
            </label>
        </div>
    );
}
