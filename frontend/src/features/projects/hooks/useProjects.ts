import { useState, useEffect, useCallback } from 'react';
import { ProjectService } from '../services/ProjectService';
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../types/Project';

export const useProjects = (statusFilter?: string) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProjects = useCallback(async () => {
        setLoading(true);
        try {
            const data = await ProjectService.listProjects(statusFilter);
            setProjects(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const createProject = async (data: CreateProjectRequest) => {
        try {
            await ProjectService.createProject(data);
            await fetchProjects();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to create project');
        }
    };

    const updateProject = async (id: string, data: UpdateProjectRequest) => {
        try {
            await ProjectService.updateProject(id, data);
            await fetchProjects();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to update project');
        }
    };

    const deleteProject = async (id: string) => {
        try {
            await ProjectService.deleteProject(id);
            await fetchProjects();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to delete project');
        }
    };

    return {
        projects,
        loading,
        error,
        refresh: fetchProjects,
        createProject,
        updateProject,
        deleteProject,
    };
};
