import { useState, useEffect, useCallback } from 'react';
import { TaskService } from '../services/TaskService';
import type { SprintBoardData } from '../types/Task';

export const useSprintTasks = (sprintId: string, departmentId?: string) => {
    const [boardData, setBoardData] = useState<SprintBoardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchBoard = useCallback(async () => {
        setLoading(true);
        try {
            const data = await TaskService.getSprintBoard(sprintId, departmentId);
            setBoardData(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to load sprint board');
        } finally {
            setLoading(false);
        }
    }, [sprintId, departmentId]);

    useEffect(() => {
        fetchBoard();
    }, [fetchBoard]);

    return { boardData, loading, error, refresh: fetchBoard };
};
