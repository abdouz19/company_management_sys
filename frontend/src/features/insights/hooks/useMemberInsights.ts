import { useState, useCallback, useEffect } from 'react';
import { InsightsService } from '../services/InsightsService';
import type { MemberInsightRow } from '../types/Insights';

export function useMemberInsights() {
    const [rows, setRows] = useState<MemberInsightRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [projectId, setProjectId] = useState('');
    const [departmentId, setDepartmentId] = useState('');

    const fetchInsights = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await InsightsService.getInsights({
                projectId: projectId || undefined,
                departmentId: departmentId || undefined,
            });
            setRows(data);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to load insights';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }, [projectId, departmentId]);

    useEffect(() => {
        fetchInsights();
    }, [fetchInsights]);

    return { rows, loading, error, projectId, setProjectId, departmentId, setDepartmentId };
}
