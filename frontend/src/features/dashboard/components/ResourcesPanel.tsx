import { useState } from 'react';
import type { ProjectResource, ResourceType } from '../../sprints/types/Resource';

interface ResourcesPanelProps {
  resources: ProjectResource[];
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

const ALL_TYPES: Array<ResourceType | 'all'> = ['all', 'gitlab', 'figma', 'notion', 'doc', 'pdf', 'other'];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function ResourcesPanel({ resources }: ResourcesPanelProps) {
  const [activeFilter, setActiveFilter] = useState<ResourceType | 'all'>('all');

  const filtered = activeFilter === 'all' ? resources : resources.filter((r) => r.type === activeFilter);

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-200 mb-4">Resources</h2>

      {/* Type filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {ALL_TYPES.map((type) => {
          const count = type === 'all' ? resources.length : resources.filter((r) => r.type === type).length;
          if (type !== 'all' && count === 0) return null;
          return (
            <button
              key={type}
              onClick={() => setActiveFilter(type)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                activeFilter === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              {type === 'all' ? 'All' : TYPE_LABELS[type]} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">No resources shared yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-3"
            >
              <span className={`inline-flex items-center self-start px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLORS[r.type]}`}>
                {TYPE_LABELS[r.type]}
              </span>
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
    </section>
  );
}
