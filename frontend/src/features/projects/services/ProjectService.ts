import api from '../../../services/api';
import type { Project, CreateProjectRequest, UpdateProjectRequest, ProjectDetail } from '../types/Project';

export const ProjectService = {
    /**
     * List all projects
     */
    async listProjects(status?: string): Promise<Project[]> {
        const url = status ? `/projects?status=${status}` : '/projects';
        const response = await api.get(url);
        return response.data.data;
    },

    /**
     * Get project by ID
     */
    async getProjectById(id: string): Promise<Project> {
        const response = await api.get(`/projects/${id}`);
        return response.data.data;
    },

    /**
     * Create new project
     */
    async createProject(data: CreateProjectRequest): Promise<Project> {
        const response = await api.post('/projects', data);
        return response.data.data;
    },

    /**
     * Update project
     */
    async updateProject(id: string, data: UpdateProjectRequest): Promise<Project> {
        const response = await api.patch(`/projects/${id}`, data);
        return response.data.data;
    },

    /**
     * Delete project
     */
    async deleteProject(id: string): Promise<void> {
        await api.delete(`/projects/${id}`);
    },

    /**
     * Get project detail with populated members and venture lead info
     */
    async getProjectDetail(id: string): Promise<ProjectDetail> {
        const response = await api.get(`/projects/${id}/detail`);
        return response.data.data;
    },

    /**
     * Assign a Venture Lead to a project (GM only)
     */
    async assignVentureLead(projectId: string, ventureleadId: string): Promise<ProjectDetail> {
        const response = await api.patch(`/projects/${projectId}/venture-lead`, { ventureleadId });
        return response.data.data;
    },

    /**
     * Remove the Venture Lead from a project (GM only)
     */
    async removeVentureLead(projectId: string): Promise<ProjectDetail> {
        const response = await api.delete(`/projects/${projectId}/venture-lead`);
        return response.data.data;
    },
};
