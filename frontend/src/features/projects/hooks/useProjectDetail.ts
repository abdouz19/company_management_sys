import { useState, useCallback, useEffect } from 'react';
import { ProjectService } from '../services/ProjectService';
import type { ProjectDetail } from '../types/Project';

export function useProjectDetail(projectId: string) {
    const [detail, setDetail] = useState<ProjectDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDetail = useCallback(async () => {
        if (!projectId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await ProjectService.getProjectDetail(projectId);
            setDetail(data);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to load project detail';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchDetail();
    }, [fetchDetail]);

    return { detail, loading, error, refresh: fetchDetail };
}
