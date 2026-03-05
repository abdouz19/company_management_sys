import { ProgressBar } from '../../../shared/components/ProgressBar';
import type { ActiveSprintData, ClosedSprintSummary } from '../types/Dashboard';

interface SprintStatsPanelProps {
  activeSprint: ActiveSprintData | null;
  lastClosedSprint: ClosedSprintSummary | null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function SprintStatsPanel({ activeSprint, lastClosedSprint }: SprintStatsPanelProps) {
  if (!activeSprint) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-2">No active sprint</p>
        {lastClosedSprint ? (
          <div>
            <p className="font-semibold text-gray-800 dark:text-slate-200 mb-1">
              Last sprint: {lastClosedSprint.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {formatDate(lastClosedSprint.startDate)} – {formatDate(lastClosedSprint.endDate)}
            </p>
            <p className="mt-2 text-sm text-gray-700 dark:text-slate-300">
              Completed {lastClosedSprint.doneTasks} / {lastClosedSprint.totalTasks} tasks ({lastClosedSprint.completionPercent}%)
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-slate-400">No sprint history available.</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6 space-y-5">
      {/* Sprint header */}
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{activeSprint.name}</h2>
        <span className="text-xs text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-700 px-2.5 py-0.5 rounded-full">
          {formatDate(activeSprint.startDate)} – {formatDate(activeSprint.endDate)}
        </span>
        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
          activeSprint.daysRemaining > 0
            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
            : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
        }`}>
          {activeSprint.daysRemaining > 0
            ? `${activeSprint.daysRemaining}d remaining`
            : 'Sprint ended'}
        </span>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-3 text-center">
          <span className="block text-2xl font-bold text-gray-900 dark:text-slate-100">{activeSprint.totalTasks}</span>
          <span className="block text-xs text-gray-500 dark:text-slate-400 mt-0.5">Total tasks</span>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
          <span className="block text-2xl font-bold text-green-700 dark:text-green-300">{activeSprint.doneTasks}</span>
          <span className="block text-xs text-gray-500 dark:text-slate-400 mt-0.5">Done</span>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
          <span className="block text-2xl font-bold text-blue-700 dark:text-blue-300">{activeSprint.inProgressTasks}</span>
          <span className="block text-xs text-gray-500 dark:text-slate-400 mt-0.5">In Progress</span>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-sm text-gray-600 dark:text-slate-400">Overall completion</span>
          <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">{activeSprint.completionPercent}%</span>
        </div>
        <ProgressBar value={activeSprint.completionPercent} />
      </div>

      {/* Sprint comparison */}
      {activeSprint.comparison ? (
        <p className="text-sm text-gray-600 dark:text-slate-400">
          Last sprint ({activeSprint.comparison.previousSprintName}):{' '}
          {activeSprint.comparison.previousCompletionPercent !== null
            ? <span className="font-medium text-gray-800 dark:text-slate-200">{activeSprint.comparison.previousCompletionPercent}% done</span>
            : 'No previous sprint'}
        </p>
      ) : (
        <p className="text-sm text-gray-500 dark:text-slate-400">No previous sprint to compare.</p>
      )}
    </div>
  );
}
