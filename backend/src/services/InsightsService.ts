import mongoose from 'mongoose';
import { Task } from '../models/Task';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Department } from '../models/Department';
import type { MemberInsightRow } from '../types/insights';

interface InsightsFilters {
    projectId?: string;
    departmentId?: string;
}

interface TaskAggResult {
    _id: mongoose.Types.ObjectId;
    tasksCompleted: number;
    tasksInProgress: number;
    tasksInReview: number;
    totalTasks: number;
}

export class InsightsService {
    static async getMemberInsights(filters: InsightsFilters = {}): Promise<MemberInsightRow[]> {
        const { projectId, departmentId } = filters;

        // Step 1: Determine the set of user IDs to show
        let scopedUserIds: mongoose.Types.ObjectId[] | null = null;

        if (projectId) {
            const project = await Project.findById(projectId).lean();
            if (!project) return [];
            scopedUserIds = project.memberIds as mongoose.Types.ObjectId[];
        }

        // Step 2: Aggregate task stats per user
        const matchStage: Record<string, unknown> = {};
        if (scopedUserIds) {
            matchStage['assignedTo'] = { $in: scopedUserIds };
        }

        const taskStats: TaskAggResult[] = await Task.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$assignedTo',
                    tasksCompleted: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } },
                    tasksInProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
                    tasksInReview: { $sum: { $cond: [{ $eq: ['$status', 'In Review'] }, 1, 0] } },
                    totalTasks: { $sum: 1 },
                },
            },
        ]);

        const statsMap = new Map<string, Omit<TaskAggResult, '_id'>>(
            taskStats.map(s => [s._id.toString(), {
                tasksCompleted: s.tasksCompleted,
                tasksInProgress: s.tasksInProgress,
                tasksInReview: s.tasksInReview,
                totalTasks: s.totalTasks,
            }])
        );

        // Step 3: Fetch all relevant users
        const userQuery: Record<string, unknown> = {};
        if (scopedUserIds) userQuery['_id'] = { $in: scopedUserIds };
        if (departmentId) userQuery['departmentId'] = new mongoose.Types.ObjectId(departmentId);

        const users = await User.find(userQuery).lean();

        // Step 4: Fetch all department names
        const deptIds = [...new Set(users.map(u => u.departmentId?.toString()).filter(Boolean))] as string[];
        const departments = await Department.find({
            _id: { $in: deptIds.map(id => new mongoose.Types.ObjectId(id)) },
        }).lean();
        const deptMap = new Map<string, string>(
            departments.map(d => [(d._id as mongoose.Types.ObjectId).toString(), d.name])
        );

        // Step 5: Fetch venture lead mappings (userId → projectId they lead)
        const vlProjects = await Project.find({ ventureleadId: { $ne: null } }, { ventureleadId: 1 }).lean();
        const vlMap = new Map<string, string>(
            vlProjects.map(p => [
                (p.ventureleadId as mongoose.Types.ObjectId).toString(),
                (p._id as mongoose.Types.ObjectId).toString(),
            ])
        );

        // Step 6: Build rows — include all users, even those with 0 tasks
        const rows: MemberInsightRow[] = users.map(u => {
            const userId = (u._id as mongoose.Types.ObjectId).toString();
            const stats = statsMap.get(userId) ?? { tasksCompleted: 0, tasksInProgress: 0, tasksInReview: 0, totalTasks: 0 };
            const vlProjectId = vlMap.get(userId);
            const deptId = u.departmentId?.toString() ?? null;

            return {
                userId,
                name: u.name,
                email: u.email,
                role: u.role,
                departmentId: deptId,
                departmentName: deptId ? (deptMap.get(deptId) ?? null) : null,
                isVentureLead: vlProjectId !== undefined,
                ventureleadProjectId: vlProjectId,
                tasksCompleted: stats.tasksCompleted,
                tasksInProgress: stats.tasksInProgress,
                tasksInReview: stats.tasksInReview,
                totalTasks: stats.totalTasks,
                completionRate: stats.totalTasks > 0 ? Math.round((stats.tasksCompleted / stats.totalTasks) * 100) : 0,
                rank: 0, // assigned after sort
            };
        });

        // Step 7: Sort by tasksCompleted DESC, then name ASC; assign rank
        rows.sort((a, b) => {
            if (b.tasksCompleted !== a.tasksCompleted) return b.tasksCompleted - a.tasksCompleted;
            return a.name.localeCompare(b.name);
        });
        rows.forEach((row, i) => { row.rank = i + 1; });

        return rows;
    }
}
