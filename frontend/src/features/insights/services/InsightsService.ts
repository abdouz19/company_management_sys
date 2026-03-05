import api from '../../../services/api';
import type { MemberInsightRow } from '../types/Insights';

interface InsightsFilters {
    projectId?: string;
    departmentId?: string;
}

export const InsightsService = {
    async getInsights(filters: InsightsFilters = {}): Promise<MemberInsightRow[]> {
        const params: Record<string, string> = {};
        if (filters.projectId) params.projectId = filters.projectId;
        if (filters.departmentId) params.departmentId = filters.departmentId;
        const response = await api.get('/insights/members', { params });
        return response.data.data;
    },
};
