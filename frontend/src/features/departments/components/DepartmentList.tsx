import type { Department } from '../types/Department';
import { Button } from '../../../shared/components/Button';

interface DepartmentListProps {
    departments: Department[];
    canEdit: boolean;
    onAssign?: (deptId: string) => void;
}

export function DepartmentList({ departments, canEdit, onAssign }: DepartmentListProps) {
    if (departments.length === 0) {
        return (
            <div className="text-center py-10 text-slate-500 dark:text-slate-400">
                No departments found.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
                <div key={dept.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{dept.name}</h3>
                        <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-medium px-2.5 py-0.5 rounded-full">
                            {dept.memberCount} Members
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                        Created on {new Date(dept.createdAt).toLocaleDateString()}
                    </p>
                    {canEdit && (
                        <div className="flex gap-2">
                            <Button
                                variant="primary"
                                className="text-sm py-1 px-3"
                                onClick={() => onAssign?.(dept.id)}
                            >
                                Assign Member
                            </Button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
