export interface SprintResponse {
    id: string;
    projectId: string;
    name: string;
    startDate: string;
    endDate: string;
    status: 'active' | 'closed';
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSprintRequest {
    name: string;
    startDate: string; // ISO 8601; endDate computed as startDate + 7 days
}
