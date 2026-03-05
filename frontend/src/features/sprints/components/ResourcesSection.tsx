import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useResources } from '../hooks/useResources';
import { AddResourceModal } from './AddResourceModal';
import type { ResourceType } from '../types/Resource';

interface ResourcesSectionProps {
  projectId: string;
}

const TYPE_LABELS: Record<ResourceType, string> = {
  gitlab: 'GitLab',
  figma: 'Figma',
  notion: 'Notion',
  doc: 'Doc',
  pdf: 'PDF',
  other: 'Link',
};

const TYPE_COLORS: Record<ResourceType, string> = {
  gitlab: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  figma: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  notion: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
  doc: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  pdf: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-300',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function ResourcesSection({ projectId }: ResourcesSectionProps) {
  const { user } = useAuth();
  const { resources, loading, error, addResource, deleteResource } = useResources(projectId);
  const [collapsed, setCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const canDelete = (addedById: string) =>
    user?.userId === addedById || user?.role === 'Founder' || user?.role === 'General Manager';

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-2 text-base font-semibold text-gray-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <span>{collapsed ? '▶' : '▼'}</span>
          Resources
          <span className="text-sm font-normal text-gray-500 dark:text-slate-400">({resources.length})</span>
        </button>
        <button
          onClick={() => setShowModal(true)}
          className="px-3 py-1.5 text-xs font-medium rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          + Add Resource
        </button>
      </div>

      {!collapsed && (
        <div>
          {loading && <p className="text-sm text-gray-500 dark:text-slate-400">Loading resources…</p>}
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {!loading && !error && resources.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-slate-400">No resources yet. Add one to share with the team.</p>
          )}
          {!loading && !error && resources.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLORS[r.type]}`}>
                      {TYPE_LABELS[r.type]}
                    </span>
                    {canDelete(r.addedBy.id) && (
                      <button
                        onClick={() => deleteResource(r.id)}
                        className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 text-xs"
                        aria-label="Delete resource"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                    title={r.label}
                  >
                    {r.label}
                  </a>
                  <p className="text-xs text-gray-400 dark:text-slate-500">
                    {r.addedBy.name} · {formatDate(r.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showModal && (
        <AddResourceModal
          onSubmit={addResource}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
