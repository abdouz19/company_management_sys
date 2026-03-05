import api from '../../../services/api';
import type { ProjectResource } from '../types/Resource';

export const ResourceService = {
  async listResources(projectId: string): Promise<ProjectResource[]> {
    const response = await api.get(`/projects/${projectId}/resources`);
    return response.data.data as ProjectResource[];
  },

  async addResource(projectId: string, data: { label: string; url: string }): Promise<ProjectResource> {
    const response = await api.post(`/projects/${projectId}/resources`, data);
    return response.data.data as ProjectResource;
  },

  async deleteResource(projectId: string, resourceId: string): Promise<void> {
    await api.delete(`/projects/${projectId}/resources/${resourceId}`);
  },
};
