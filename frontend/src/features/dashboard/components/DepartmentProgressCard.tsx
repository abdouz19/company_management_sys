import { ProgressBar } from '../../../shared/components/ProgressBar';
import type { DepartmentProgress } from '../types/Dashboard';

interface DepartmentProgressCardProps {
  department: DepartmentProgress;
}

export function DepartmentProgressCard({ department }: DepartmentProgressCardProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 flex flex-col gap-4">
      <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
        {department.departmentName}
      </h3>

      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">To-do</span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
            {department.todo}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">In Progress</span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
            {department.inProgress}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">In Review</span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
            {department.inReview}
          </span>
        </div>
        <div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Done</span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
            {department.done}
          </span>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">Completion</span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {department.completionPercent}%
          </span>
        </div>
        <ProgressBar value={department.completionPercent} />
      </div>
    </div>
  );
}
