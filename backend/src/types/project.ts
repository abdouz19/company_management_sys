export type ProjectStatus = 'planning' | 'active' | 'completed';

export interface ProjectResponse {
    id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    progress: number;
    memberIds: string[];
    ventureleadId?: string;
    createdAt: string;
    updatedAt: string;
    completedAt?: string;
}

export interface CreateProjectRequest {
    name: string;
    description?: string;
    status?: ProjectStatus;
    progress?: number;
}

export interface UpdateProjectRequest {
    name?: string;
    description?: string;
    status?: ProjectStatus;
    progress?: number;
    memberIds?: string[];
    ventureleadId?: string | null;
}
