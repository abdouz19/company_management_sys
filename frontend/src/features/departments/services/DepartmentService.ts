import api from '../../../services/api';
import type { Department } from '../types/Department';

export const DepartmentService = {
    /**
     * List all departments
     */
    async listDepartments(): Promise<Department[]> {
        const response = await api.get('/departments');
        return response.data.data;
    },

    /**
     * Assign a member to a department
     */
    async assignMember(departmentId: string, userId: string): Promise<void> {
        await api.post(`/departments/${departmentId}/assign`, { userId });
    },

    /**
     * Unassign a member from a department
     */
    async unassignMember(departmentId: string, userId: string): Promise<void> {
        await api.delete(`/departments/${departmentId}/members/${userId}`);
    },
};
