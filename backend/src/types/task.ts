export interface TaskResponse {
    id: string;
    projectId: string;
    sprintId: string;
    createdBy: string;
    createdByName: string;
    assignedTo: string;
    departmentId: string;
    title: string;
    description: string;
    status: 'To-do' | 'In Progress' | 'In Review' | 'Done';
    createdAt: string;
    updatedAt: string;
}

export interface CreateTaskRequest {
    title: string;
    description?: string;
}

export interface UpdateTaskRequest {
    title?: string;
    description?: string;
    status?: 'To-do' | 'In Progress' | 'In Review' | 'Done';
}

export interface SprintBoardDepartment {
    departmentId: string;
    departmentName: string;
    tasks: TaskResponse[];
}

export interface SprintBoardResponse {
    sprint: {
        id: string;
        name: string;
        status: 'active' | 'closed';
        startDate: string;
        endDate: string;
    };
    departments: SprintBoardDepartment[];
}
