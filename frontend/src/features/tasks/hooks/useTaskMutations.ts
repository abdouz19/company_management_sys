import { useState } from 'react';
import { TaskService } from '../services/TaskService';
import type { Task, CreateTaskPayload, UpdateTaskPayload } from '../types/Task';

export const useTaskMutations = (onSuccess?: () => void) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createTask = async (sprintId: string, payload: CreateTaskPayload): Promise<Task | null> => {
        setLoading(true);
        setError(null);
        try {
            const task = await TaskService.createTask(sprintId, payload);
            onSuccess?.();
            return task;
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to create task');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (taskId: string, status: Task['status']): Promise<Task | null> => {
        setLoading(true);
        setError(null);
        try {
            const task = await TaskService.updateTaskStatus(taskId, status);
            onSuccess?.();
            return task;
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update status');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const updateDetails = async (taskId: string, payload: UpdateTaskPayload): Promise<Task | null> => {
        setLoading(true);
        setError(null);
        try {
            const task = await TaskService.updateTaskDetails(taskId, payload);
            onSuccess?.();
            return task;
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update task');
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { createTask, updateStatus, updateDetails, loading, error };
};
