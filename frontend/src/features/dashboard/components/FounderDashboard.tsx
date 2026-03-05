import { useFounderDashboard } from '../hooks/useFounderDashboard';
import { useMVPProgress } from '../hooks/useMVPProgress';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { NoProjectState } from './NoProjectState';
import { DepartmentProgressCard } from './DepartmentProgressCard';
import { SprintStatsPanel } from './SprintStatsPanel';
import { MVPProgressSection } from './MVPProgressSection';
import { ResourcesPanel } from './ResourcesPanel';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  completed: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300',
  paused: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
};

export function FounderDashboard() {
  const { data, resources, loading, error } = useFounderDashboard();
  const { data: mvpData, loading: mvpLoading } = useMVPProgress();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-red-700 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (!data || !data.project) {
    return <NoProjectState />;
  }

  const { project, activeSprint, lastClosedSprint } = data;
  const statusColor = STATUS_COLORS[project.status] ?? STATUS_COLORS['active'];

  return (
    <div className="space-y-8">
      {/* Project header */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{project.name}</h1>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor}`}>
          {project.status}
        </span>
      </div>

      {/* Sprint stats */}
      <SprintStatsPanel activeSprint={activeSprint} lastClosedSprint={lastClosedSprint} />

      {/* MVP Progress */}
      <MVPProgressSection data={mvpData} loading={mvpLoading} />

      {/* Department breakdown */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-4">
          Department Progress
        </h2>

        {!activeSprint ? (
          <p className="text-gray-500 dark:text-slate-400">No active sprint — no department breakdown available.</p>
        ) : activeSprint.departmentBreakdown.length === 0 ? (
          <p className="text-gray-500 dark:text-slate-400">No tasks assigned in the active sprint yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeSprint.departmentBreakdown.map((dept) => (
              <DepartmentProgressCard key={dept.departmentId} department={dept} />
            ))}
          </div>
        )}
      </section>

      {/* Resources panel */}
      <ResourcesPanel resources={resources} />
    </div>
  );
}
