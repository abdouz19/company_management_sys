import api from '../../../services/api';
import type { Sprint, CreateSprintPayload } from '../types/Sprint';

export const SprintService = {
    async listSprints(projectId: string): Promise<Sprint[]> {
        const response = await api.get(`/projects/${projectId}/sprints`);
        return response.data.data;
    },

    async getActiveSprint(projectId: string): Promise<Sprint | null> {
        try {
            const response = await api.get(`/projects/${projectId}/sprints/active`);
            return response.data.data;
        } catch (err: any) {
            if (err.response?.status === 404) return null;
            throw err;
        }
    },

    async createSprint(projectId: string, payload: CreateSprintPayload): Promise<Sprint> {
        const response = await api.post(`/projects/${projectId}/sprints`, payload);
        return response.data.data;
    },

    async closeSprint(projectId: string, sprintId: string): Promise<Sprint> {
        const response = await api.patch(`/projects/${projectId}/sprints/${sprintId}/close`);
        return response.data.data;
    },
};
