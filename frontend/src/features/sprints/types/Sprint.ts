export type SprintStatus = 'active' | 'closed';

export interface Sprint {
    id: string;
    projectId: string;
    name: string;
    startDate: string;
    endDate: string;
    status: SprintStatus;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSprintPayload {
    name: string;
    startDate: string;
}
