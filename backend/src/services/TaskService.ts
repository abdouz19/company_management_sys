import mongoose from 'mongoose';
import { Task, ITask, TaskStatus } from '../models/Task';
import { Sprint } from '../models/Sprint';
import { User } from '../models/User';
import { Department } from '../models/Department';
import {
    TaskResponse,
    CreateTaskRequest,
    UpdateTaskRequest,
    SprintBoardResponse,
    SprintBoardDepartment,
} from '../types/task';

interface RequestUser {
    userId: string;
    role: 'Founder' | 'General Manager' | 'Worker';
    departmentId?: string;
}

export class TaskService {
    /**
     * Create a new task in an active sprint
     * Auto-populates projectId, createdBy, assignedTo, departmentId from sprint + requestUser
     */
    static async createTask(
        sprintId: string,
        data: CreateTaskRequest,
        requestUser: RequestUser
    ): Promise<TaskResponse> {
        const sprint = await Sprint.findById(sprintId);
        if (!sprint) {
            const error = new Error('Sprint not found');
            (error as any).status = 404;
            throw error;
        }
        if (sprint.status !== 'active') {
            const error = new Error('No active sprint. Tasks can only be created in an active sprint.');
            (error as any).status = 400;
            (error as any).code = 'SPRINT_NOT_ACTIVE';
            throw error;
        }

        // Fetch fresh department from user record (token may be stale)
        const user = await User.findById(requestUser.userId);
        if (!user || !user.departmentId) {
            const error = new Error('You must be assigned to a department to create tasks.');
            (error as any).status = 400;
            (error as any).code = 'NO_DEPARTMENT';
            throw error;
        }

        const task = new Task({
            projectId: sprint.projectId,
            sprintId: sprint._id,
            createdBy: requestUser.userId,
            assignedTo: requestUser.userId,
            departmentId: user.departmentId,
            title: data.title,
            description: data.description || '',
            status: TaskStatus.TODO,
        });

        await task.save();
        return this.formatTask(task, user.name);
    }

    /**
     * Get a task by ID
     */
    static async getTaskById(taskId: string): Promise<TaskResponse> {
        const task = await Task.findById(taskId);
        if (!task) {
            const error = new Error('Task not found');
            (error as any).status = 404;
            throw error;
        }
        const creator = await User.findById(task.createdBy);
        return this.formatTask(task, creator?.name || 'Unknown');
    }

    /**
     * Update a task's status and/or title/description
     * Enforces: Done gate, task-locked guard, edit ownership
     */
    static async updateTask(
        taskId: string,
        data: UpdateTaskRequest,
        requestUser: RequestUser
    ): Promise<TaskResponse> {
        const task = await Task.findById(taskId);
        if (!task) {
            const error = new Error('Task not found');
            (error as any).status = 404;
            throw error;
        }

        // Block all changes on Done tasks
        if (task.status === TaskStatus.DONE) {
            const error = new Error('This task is complete and can no longer be modified.');
            (error as any).status = 403;
            (error as any).code = 'TASK_LOCKED';
            throw error;
        }

        // Done gate: only Founder or General Manager can set status to Done
        if (data.status === TaskStatus.DONE) {
            if (requestUser.role !== 'Founder' && requestUser.role !== 'General Manager') {
                const error = new Error('Only Founders and General Managers can mark a task as Done.');
                (error as any).status = 403;
                (error as any).code = 'DONE_FORBIDDEN';
                throw error;
            }
        }

        // Edit ownership: only task creator can edit title/description
        if (data.title !== undefined || data.description !== undefined) {
            if (task.createdBy.toString() !== requestUser.userId) {
                const error = new Error('Only the task creator can edit task details.');
                (error as any).status = 403;
                (error as any).code = 'EDIT_FORBIDDEN';
                throw error;
            }
        }

        if (data.title !== undefined) task.title = data.title;
        if (data.description !== undefined) task.description = data.description;
        if (data.status !== undefined) task.status = data.status as TaskStatus;

        await task.save();
        const creator = await User.findById(task.createdBy);
        return this.formatTask(task, creator?.name || 'Unknown');
    }

    /**
     * Get sprint board data grouped by department
     */
    static async getSprintBoard(
        sprintId: string,
        departmentId?: string
    ): Promise<SprintBoardResponse> {
        const sprint = await Sprint.findById(sprintId);
        if (!sprint) {
            const error = new Error('Sprint not found');
            (error as any).status = 404;
            throw error;
        }

        const query: Record<string, unknown> = { sprintId };
        if (departmentId) {
            query.departmentId = departmentId;
        }

        const tasks = await Task.find(query).sort({ createdAt: 1 });

        // Collect unique department IDs and creator IDs
        const departmentIds = [...new Set(tasks.map(t => t.departmentId.toString()))];
        const creatorIds = [...new Set(tasks.map(t => t.createdBy.toString()))];

        const [departments, creators] = await Promise.all([
            Department.find({ _id: { $in: departmentIds } }),
            User.find({ _id: { $in: creatorIds } }, 'name'),
        ]);

        const deptMap = new Map(departments.map(d => [d._id.toString(), d.name]));
        const creatorMap = new Map(creators.map(u => [u._id.toString(), u.name]));

        // Group tasks by department
        const grouped = new Map<string, { departmentId: string; departmentName: string; tasks: TaskResponse[] }>();

        for (const task of tasks) {
            const deptId = task.departmentId.toString();
            const deptName = deptMap.get(deptId) || 'Unknown Department';
            const creatorName = creatorMap.get(task.createdBy.toString()) || 'Unknown';

            if (!grouped.has(deptId)) {
                grouped.set(deptId, { departmentId: deptId, departmentName: deptName, tasks: [] });
            }
            grouped.get(deptId)!.tasks.push(this.formatTask(task, creatorName));
        }

        // Sort departments alphabetically
        const sortedDepartments: SprintBoardDepartment[] = Array.from(grouped.values()).sort(
            (a, b) => a.departmentName.localeCompare(b.departmentName)
        );

        return {
            sprint: {
                id: sprint._id.toString(),
                name: sprint.name,
                status: sprint.status,
                startDate: sprint.startDate.toISOString(),
                endDate: sprint.endDate.toISOString(),
            },
            departments: sortedDepartments,
        };
    }

    static formatTask(task: ITask, creatorName: string): TaskResponse {
        return {
            id: task._id.toString(),
            projectId: task.projectId.toString(),
            sprintId: task.sprintId.toString(),
            createdBy: task.createdBy.toString(),
            createdByName: creatorName,
            assignedTo: task.assignedTo.toString(),
            departmentId: task.departmentId.toString(),
            title: task.title,
            description: task.description,
            status: task.status as TaskResponse['status'],
            createdAt: task.createdAt.toISOString(),
            updatedAt: task.updatedAt.toISOString(),
        };
    }
}
