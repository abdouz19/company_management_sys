export type TaskStatus = 'To-do' | 'In Progress' | 'In Review' | 'Done';

export const TASK_STATUSES: TaskStatus[] = ['To-do', 'In Progress', 'In Review', 'Done'];
export const MEMBER_STATUSES: TaskStatus[] = ['To-do', 'In Progress', 'In Review'];

export interface Task {
    id: string;
    projectId: string;
    sprintId: string;
    createdBy: string;
    createdByName: string;
    assignedTo: string;
    departmentId: string;
    title: string;
    description: string;
    status: TaskStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTaskPayload {
    title: string;
    description?: string;
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: TaskStatus;
}

export interface SprintBoardDepartment {
    departmentId: string;
    departmentName: string;
    tasks: Task[];
}

export interface SprintBoardData {
    sprint: {
        id: string;
        name: string;
        status: 'active' | 'closed';
        startDate: string;
        endDate: string;
    };
    departments: SprintBoardDepartment[];
}
