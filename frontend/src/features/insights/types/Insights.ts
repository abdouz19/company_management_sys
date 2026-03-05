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
