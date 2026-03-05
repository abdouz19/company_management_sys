export interface ProjectInfo {
  id: string;
  name: string;
  status: string;
  progress: number;
}

export interface DepartmentProgress {
  departmentId: string;
  departmentName: string;
  total: number;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  completionPercent: number;
}

export interface SprintComparison {
  previousSprintName: string;
  previousCompletionPercent: number | null;
}

export interface ActiveSprintData {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  inReviewTasks: number;
  toDoTasks: number;
  completionPercent: number;
  departmentBreakdown: DepartmentProgress[];
  comparison: SprintComparison | null;
}

export interface ClosedSprintSummary {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  totalTasks: number;
  doneTasks: number;
  completionPercent: number;
}

export interface DashboardData {
  project: ProjectInfo | null;
  activeSprint: ActiveSprintData | null;
  lastClosedSprint: ClosedSprintSummary | null;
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
