import { useState, useEffect, useCallback } from 'react';
import { ResourceService } from '../services/ResourceService';
import type { ProjectResource } from '../types/Resource';

interface UseResourcesResult {
  resources: ProjectResource[];
  loading: boolean;
  error: string | null;
  addResource: (label: string, url: string) => Promise<void>;
  deleteResource: (resourceId: string) => Promise<void>;
  refresh: () => void;
}

export function useResources(projectId: string): UseResourcesResult {
  const [resources, setResources] = useState<ProjectResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ResourceService.listResources(projectId);
      setResources(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load resources';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const addResource = useCallback(async (label: string, url: string) => {
    const newResource = await ResourceService.addResource(projectId, { label, url });
    setResources((prev) => [newResource, ...prev]);
  }, [projectId]);

  const deleteResource = useCallback(async (resourceId: string) => {
    await ResourceService.deleteResource(projectId, resourceId);
    setResources((prev) => prev.filter((r) => r.id !== resourceId));
  }, [projectId]);

  return { resources, loading, error, addResource, deleteResource, refresh: fetch };
}
