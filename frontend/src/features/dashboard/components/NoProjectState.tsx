export function NoProjectState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-6xl mb-6 text-gray-300 dark:text-slate-600">📋</div>
      <h2 className="text-xl font-semibold text-gray-700 dark:text-slate-300 mb-2">
        No project assigned
      </h2>
      <p className="text-gray-500 dark:text-slate-400 max-w-sm">
        You are not assigned to a project yet. Contact your administrator to get started.
      </p>
    </div>
  );
}
