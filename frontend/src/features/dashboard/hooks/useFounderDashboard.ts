import { useState, useEffect, useCallback } from 'react';
import { DashboardService } from '../services/DashboardService';
import { ResourceService } from '../../sprints/services/ResourceService';
import type { DashboardData } from '../types/Dashboard';
import type { ProjectResource } from '../../sprints/types/Resource';

interface UseFounderDashboardResult {
  data: DashboardData | null;
  resources: ProjectResource[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useFounderDashboard(): UseFounderDashboardResult {
  const [data, setData] = useState<DashboardData | null>(null);
  const [resources, setResources] = useState<ProjectResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await DashboardService.getDashboard();
      setData(result);
      if (result.project?.id) {
        try {
          const projectResources = await ResourceService.listResources(result.project.id);
          setResources(projectResources);
        } catch {
          setResources([]);
        }
      } else {
        setResources([]);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load dashboard';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, resources, loading, error, refresh: fetch };
}
