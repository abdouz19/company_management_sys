import api from '../../../services/api';
import type { Task, CreateTaskPayload, UpdateTaskPayload, SprintBoardData } from '../types/Task';

export const TaskService = {
    async createTask(sprintId: string, payload: CreateTaskPayload): Promise<Task> {
        const response = await api.post(`/sprints/${sprintId}/tasks`, payload);
        return response.data.data;
    },

    async getTaskById(taskId: string): Promise<Task> {
        const response = await api.get(`/tasks/${taskId}`);
        return response.data.data;
    },

    async updateTaskStatus(taskId: string, status: Task['status']): Promise<Task> {
        const response = await api.patch(`/tasks/${taskId}`, { status });
        return response.data.data;
    },

    async updateTaskDetails(taskId: string, payload: UpdateTaskPayload): Promise<Task> {
        const response = await api.patch(`/tasks/${taskId}`, payload);
        return response.data.data;
    },

    async getSprintBoard(sprintId: string, departmentId?: string): Promise<SprintBoardData> {
        const params = departmentId ? `?departmentId=${departmentId}` : '';
        const response = await api.get(`/sprints/${sprintId}/tasks${params}`);
        return response.data.data;
    },
};
