export type ProjectStatus = 'planning' | 'active' | 'completed';

export interface Project {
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

export interface ProjectMember {
    userId: string;
    name: string;
    email: string;
    role: 'Founder' | 'General Manager' | 'Worker';
    departmentId: string | null;
    departmentName: string | null;
    isVentureLead: boolean;
}

export interface ProjectDetail {
    id: string;
    name: string;
    description: string;
    status: ProjectStatus;
    progress: number;
    ventureleadId: string | null;
    members: ProjectMember[];
    createdAt: string;
    updatedAt: string;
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
}
