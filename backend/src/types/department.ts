export interface DepartmentResponse {
    id: string;
    name: string;
    memberCount: number;
    createdAt: string;
}

export interface AssignmentRequest {
    userId: string;
}
