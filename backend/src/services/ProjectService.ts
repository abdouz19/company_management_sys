import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { User } from '../models/User';
import { CreateProjectRequest, UpdateProjectRequest, ProjectResponse } from '../types/project';
import type { ProjectDetail, ProjectMember } from '../types/insights';

export class ProjectService {
    /**
     * List all projects
     */
    static async listProjects(userId?: string, role?: string, status?: string): Promise<ProjectResponse[]> {
        const query: Record<string, unknown> = {};

        // RBAC: Workers only see assigned projects
        if (role === 'Worker' && userId) {
            query.memberIds = userId;
        }

        // Status filter
        if (status) {
            query.status = status;
        }

        const projects = await Project.find(query).sort({ createdAt: -1 });
        return projects.map(p => this.formatProject(p));
    }


    /**
     * Get project by ID (flat response)
     */
    static async getProjectById(id: string): Promise<ProjectResponse> {
        const project = await Project.findById(id);
        if (!project) {
            const error = new Error('Project not found');
            (error as any).status = 404;
            throw error;
        }
        return this.formatProject(project);
    }

    /**
     * Get project detail with populated members and venture lead info
     */
    static async getProjectDetail(id: string): Promise<ProjectDetail> {
        const project = await Project.findById(id).lean();
        if (!project) {
            const error = new Error('Project not found');
            (error as any).status = 404;
            throw error;
        }

        const memberIds = project.memberIds as mongoose.Types.ObjectId[];
        const users = await User.find({ _id: { $in: memberIds } })
            .populate<{ departmentId: { _id: mongoose.Types.ObjectId; name: string } | null }>('departmentId', 'name')
            .lean();

        const vlId = project.ventureleadId?.toString() ?? null;

        const members: ProjectMember[] = users.map(u => {
            const dept = u.departmentId as { _id: mongoose.Types.ObjectId; name: string } | null;
            return {
                userId: (u._id as mongoose.Types.ObjectId).toString(),
                name: u.name,
                email: u.email,
                role: u.role,
                departmentId: dept ? dept._id.toString() : null,
                departmentName: dept ? dept.name : null,
                isVentureLead: vlId !== null && (u._id as mongoose.Types.ObjectId).toString() === vlId,
            };
        });

        // Sort: venture lead first, then by name
        members.sort((a, b) => {
            if (a.isVentureLead && !b.isVentureLead) return -1;
            if (!a.isVentureLead && b.isVentureLead) return 1;
            return a.name.localeCompare(b.name);
        });

        return {
            id: (project._id as mongoose.Types.ObjectId).toString(),
            name: project.name,
            description: project.description,
            status: project.status,
            progress: project.progress,
            ventureleadId: vlId,
            members,
            createdAt: project.createdAt.toISOString(),
            updatedAt: project.updatedAt.toISOString(),
        };
    }

    /**
     * Assign or remove the Venture Lead for a project (GM only)
     */
    static async assignVentureLead(projectId: string, ventureleadId: string | null): Promise<ProjectDetail> {
        const project = await Project.findById(projectId);
        if (!project) {
            const error = new Error('Project not found');
            (error as any).status = 404;
            throw error;
        }

        if (ventureleadId !== null) {
            const isMember = project.memberIds.some(m => m.toString() === ventureleadId);
            if (!isMember) {
                const error = new Error('ventureleadId must be a valid member of this project');
                (error as any).status = 400;
                throw error;
            }
            project.ventureleadId = new mongoose.Types.ObjectId(ventureleadId);
        } else {
            project.ventureleadId = undefined;
        }

        await project.save();
        return this.getProjectDetail(projectId);
    }

    /**
     * Create new project
     */
    static async createProject(data: CreateProjectRequest): Promise<ProjectResponse> {
        const project = new Project(data);
        await project.save();
        return this.formatProject(project);
    }

    /**
     * Update project — includes FR-009 auto-clear of ventureleadId
     */
    static async updateProject(id: string, data: UpdateProjectRequest): Promise<ProjectResponse> {
        const project = await Project.findById(id);
        if (!project) {
            const error = new Error('Project not found');
            (error as any).status = 404;
            throw error;
        }

        if (data.name) project.name = data.name;
        if (data.description !== undefined) project.description = data.description;
        if (data.status) {
            project.status = data.status;
            if (data.status === 'completed' && !project.completedAt) {
                project.completedAt = new Date();
                project.progress = 100;
            } else if (data.status !== 'completed') {
                project.completedAt = undefined;
            }
        }
        if (data.progress !== undefined) project.progress = data.progress;
        if (data.memberIds) {
            // FR-009: auto-clear ventureleadId if VL is removed from member list
            if (project.ventureleadId) {
                const vlStr = project.ventureleadId.toString();
                const stillMember = data.memberIds.some(mid => mid === vlStr);
                if (!stillMember) {
                    project.ventureleadId = undefined;
                }
            }
            project.memberIds = data.memberIds as any;
        }

        await project.save();
        return this.formatProject(project);
    }

    /**
     * Delete project
     */
    static async deleteProject(id: string): Promise<void> {
        const result = await Project.deleteOne({ _id: id });
        if (result.deletedCount === 0) {
            const error = new Error('Project not found');
            (error as any).status = 404;
            throw error;
        }
    }

    /**
     * Helper to format project response (flat)
     */
    private static formatProject(project: any): ProjectResponse {
        return {
            id: project._id.toString(),
            name: project.name,
            description: project.description,
            status: project.status,
            progress: project.progress,
            memberIds: project.memberIds.map((m: any) => m.toString()),
            ventureleadId: project.ventureleadId?.toString(),
            createdAt: project.createdAt.toISOString(),
            updatedAt: project.updatedAt.toISOString(),
            completedAt: project.completedAt?.toISOString(),
        };
    }
}

