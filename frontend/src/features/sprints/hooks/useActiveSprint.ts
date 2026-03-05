import { useState, useEffect, useCallback } from 'react';
import { SprintService } from '../services/SprintService';
import type { Sprint } from '../types/Sprint';

export const useActiveSprint = (projectId: string) => {
    const [sprint, setSprint] = useState<Sprint | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchActiveSprint = useCallback(async () => {
        setLoading(true);
        try {
            const data = await SprintService.getActiveSprint(projectId);
            setSprint(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch active sprint');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        fetchActiveSprint();
    }, [fetchActiveSprint]);

    return { sprint, loading, error, refresh: fetchActiveSprint };
};
