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
    status: 'planning' | 'active' | 'completed';
    progress: number;
    ventureleadId: string | null;
    members: ProjectMember[];
    createdAt: string;
    updatedAt: string;
}

export interface MemberInsightRow {
    userId: string;
    name: string;
    email: string;
    role: 'Founder' | 'General Manager' | 'Worker';
    departmentId: string | null;
    departmentName: string | null;
    isVentureLead: boolean;
    ventureleadProjectId?: string;
    tasksCompleted: number;
    tasksInProgress: number;
    tasksInReview: number;
    totalTasks: number;
    completionRate: number;
    rank: number;
}

export interface DepartmentMVPProgress {
    departmentId: string;
    departmentName: string;
    totalTasks: number;
    doneTasks: number;
    completionPercent: number;
    isComplete: boolean;
}

export interface MVPProgressData {
    projectId: string;
    projectName: string;
    departments: DepartmentMVPProgress[];
}
