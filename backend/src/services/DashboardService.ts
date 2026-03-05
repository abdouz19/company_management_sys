import mongoose from 'mongoose';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Sprint } from '../models/Sprint';
import { Task, TaskStatus } from '../models/Task';
import { Department } from '../models/Department';
import type { MVPProgressData, DepartmentMVPProgress } from '../types/insights';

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
    previousSprintName: string | null;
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
    comparison: SprintComparison;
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

export interface ProjectInfo {
    id: string;
    name: string;
    status: string;
    progress: number;
}

export interface DashboardData {
    project: ProjectInfo | null;
    activeSprint: ActiveSprintData | null;
    lastClosedSprint: ClosedSprintSummary | null;
}

export class DashboardService {
    static async getMVPProgress(founderId: string): Promise<MVPProgressData | null> {
        const founder = await User.findById(founderId).lean();
        if (!founder || !founder.ownedProjectId) return null;

        const project = await Project.findById(founder.ownedProjectId).lean();
        if (!project) return null;

        const projectId = founder.ownedProjectId as mongoose.Types.ObjectId;

        interface DeptAgg { _id: mongoose.Types.ObjectId; totalTasks: number; doneTasks: number; }
        const deptAgg: DeptAgg[] = await Task.aggregate([
            { $match: { projectId } },
            {
                $group: {
                    _id: '$departmentId',
                    totalTasks: { $sum: 1 },
                    doneTasks: { $sum: { $cond: [{ $eq: ['$status', TaskStatus.DONE] }, 1, 0] } },
                },
            },
        ]);

        const deptIds = deptAgg.map(d => d._id);
        const departments = await Department.find({ _id: { $in: deptIds } }).lean();
        const deptNameMap = new Map<string, string>(
            departments.map(d => [(d._id as mongoose.Types.ObjectId).toString(), d.name])
        );

        const depts: DepartmentMVPProgress[] = deptAgg
            .map(d => {
                const pct = d.totalTasks > 0 ? Math.round((d.doneTasks / d.totalTasks) * 100) : 0;
                return {
                    departmentId: d._id.toString(),
                    departmentName: deptNameMap.get(d._id.toString()) ?? 'Unknown',
                    totalTasks: d.totalTasks,
                    doneTasks: d.doneTasks,
                    completionPercent: pct,
                    isComplete: pct === 100,
                };
            })
            .sort((a, b) => a.departmentName.localeCompare(b.departmentName));

        return {
            projectId: (project._id as mongoose.Types.ObjectId).toString(),
            projectName: project.name,
            departments: depts,
        };
    }

    static async getDashboardData(founderId: string): Promise<DashboardData> {
        const founder = await User.findById(founderId).lean();
        if (!founder || !founder.ownedProjectId) {
            return { project: null, activeSprint: null, lastClosedSprint: null };
        }

        const project = await Project.findById(founder.ownedProjectId).lean();
        if (!project) {
            return { project: null, activeSprint: null, lastClosedSprint: null };
        }

        const projectInfo: ProjectInfo = {
            id: (project._id as mongoose.Types.ObjectId).toString(),
            name: project.name,
            status: project.status,
            progress: project.progress,
        };

        const projectId = founder.ownedProjectId as mongoose.Types.ObjectId;

        // Find active sprint
        const activeSprint = await Sprint.findOne({ projectId, status: 'active' }).lean();

        if (activeSprint) {
            const sprintId = activeSprint._id as mongoose.Types.ObjectId;
            const tasks = await Task.find({ sprintId }).lean();

            // Count by status
            let totalTasks = tasks.length;
            let doneTasks = 0;
            let inProgressTasks = 0;
            let inReviewTasks = 0;
            let toDoTasks = 0;

            const deptTaskMap: Map<string, { todo: number; inProgress: number; inReview: number; done: number }> = new Map();

            for (const task of tasks) {
                const deptId = task.departmentId.toString();
                if (!deptTaskMap.has(deptId)) {
                    deptTaskMap.set(deptId, { todo: 0, inProgress: 0, inReview: 0, done: 0 });
                }
                const counts = deptTaskMap.get(deptId)!;

                switch (task.status) {
                    case TaskStatus.DONE:
                        doneTasks++;
                        counts.done++;
                        break;
                    case TaskStatus.IN_PROGRESS:
                        inProgressTasks++;
                        counts.inProgress++;
                        break;
                    case TaskStatus.IN_REVIEW:
                        inReviewTasks++;
                        counts.inReview++;
                        break;
                    default:
                        toDoTasks++;
                        counts.todo++;
                }
            }

            // Build department breakdown
            const departmentIds = [...deptTaskMap.keys()].map(id => new mongoose.Types.ObjectId(id));
            const departments = await Department.find({ _id: { $in: departmentIds } }).lean();
            const deptNameMap: Map<string, string> = new Map(
                departments.map(d => [(d._id as mongoose.Types.ObjectId).toString(), d.name])
            );

            const departmentBreakdown: DepartmentProgress[] = [];
            for (const [deptId, counts] of deptTaskMap.entries()) {
                const total = counts.todo + counts.inProgress + counts.inReview + counts.done;
                departmentBreakdown.push({
                    departmentId: deptId,
                    departmentName: deptNameMap.get(deptId) ?? 'Unknown',
                    total,
                    todo: counts.todo,
                    inProgress: counts.inProgress,
                    inReview: counts.inReview,
                    done: counts.done,
                    completionPercent: total > 0 ? Math.round((counts.done / total) * 100) : 0,
                });
            }

            // Sort by department name for consistent display
            departmentBreakdown.sort((a, b) => a.departmentName.localeCompare(b.departmentName));

            // Compute days remaining
            const now = Date.now();
            const endTime = new Date(activeSprint.endDate).getTime();
            const daysRemaining = Math.max(0, Math.ceil((endTime - now) / 86400000));

            const completionPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

            // Previous closed sprint comparison
            const prevSprint = await Sprint.findOne({ projectId, status: 'closed' })
                .sort({ endDate: -1 })
                .lean();

            let comparison: SprintComparison = { previousSprintName: null, previousCompletionPercent: null };
            if (prevSprint) {
                const prevSprintId = prevSprint._id as mongoose.Types.ObjectId;
                const prevTotal = await Task.countDocuments({ sprintId: prevSprintId });
                const prevDone = await Task.countDocuments({ sprintId: prevSprintId, status: TaskStatus.DONE });
                comparison = {
                    previousSprintName: prevSprint.name,
                    previousCompletionPercent: prevTotal > 0 ? Math.round((prevDone / prevTotal) * 100) : 0,
                };
            }

            const activeSprintData: ActiveSprintData = {
                id: sprintId.toString(),
                name: activeSprint.name,
                startDate: activeSprint.startDate.toISOString(),
                endDate: activeSprint.endDate.toISOString(),
                daysRemaining,
                totalTasks,
                doneTasks,
                inProgressTasks,
                inReviewTasks,
                toDoTasks,
                completionPercent,
                departmentBreakdown,
                comparison,
            };

            return { project: projectInfo, activeSprint: activeSprintData, lastClosedSprint: null };
        }

        // No active sprint — find most recent closed sprint for context
        const lastClosed = await Sprint.findOne({ projectId, status: 'closed' })
            .sort({ endDate: -1 })
            .lean();

        if (!lastClosed) {
            return { project: projectInfo, activeSprint: null, lastClosedSprint: null };
        }

        const lastClosedId = lastClosed._id as mongoose.Types.ObjectId;
        const closedTotal = await Task.countDocuments({ sprintId: lastClosedId });
        const closedDone = await Task.countDocuments({ sprintId: lastClosedId, status: TaskStatus.DONE });

        const lastClosedSprint: ClosedSprintSummary = {
            id: lastClosedId.toString(),
            name: lastClosed.name,
            startDate: lastClosed.startDate.toISOString(),
            endDate: lastClosed.endDate.toISOString(),
            totalTasks: closedTotal,
            doneTasks: closedDone,
            completionPercent: closedTotal > 0 ? Math.round((closedDone / closedTotal) * 100) : 0,
        };

        return { project: projectInfo, activeSprint: null, lastClosedSprint };
    }
}
