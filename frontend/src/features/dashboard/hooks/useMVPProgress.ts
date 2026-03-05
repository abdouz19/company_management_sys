import { useState, useCallback, useEffect } from 'react';
import { DashboardService } from '../services/DashboardService';
import type { MVPProgressData } from '../types/Dashboard';

export function useMVPProgress() {
    const [data, setData] = useState<MVPProgressData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProgress = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await DashboardService.getMVPProgress();
            setData(result);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to load MVP progress';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    return { data, loading, error };
}
