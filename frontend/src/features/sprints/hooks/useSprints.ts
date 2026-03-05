import { useState, useEffect, useCallback } from 'react';
import { SprintService } from '../services/SprintService';
import type { Sprint } from '../types/Sprint';

export const useSprints = (projectId: string) => {
    const [sprints, setSprints] = useState<Sprint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchSprints = useCallback(async () => {
        setLoading(true);
        try {
            const data = await SprintService.listSprints(projectId);
            setSprints(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch sprints');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchSprints();
    }, [fetchSprints]);

    return { sprints, loading, error, refresh: fetchSprints };
};
