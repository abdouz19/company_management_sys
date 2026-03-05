import { Sprint, ISprint } from '../models/Sprint';
import { SprintResponse, CreateSprintRequest } from '../types/sprint';

export class SprintService {
    /**
     * List all sprints for a project, ordered by startDate descending
     */
    static async listSprints(projectId: string): Promise<SprintResponse[]> {
        const sprints = await Sprint.find({ projectId }).sort({ startDate: -1 });
        return sprints.map(s => this.formatSprint(s));
    }

    /**
     * Get the currently active sprint for a project
     */
    static async getActiveSprint(projectId: string): Promise<SprintResponse> {
        const sprint = await Sprint.findOne({ projectId, status: 'active' });
        if (!sprint) {
            const error = new Error('No active sprint found for this project');
            (error as any).status = 404;
            (error as any).code = 'NO_ACTIVE_SPRINT';
            throw error;
        }
        return this.formatSprint(sprint);
    }

    /**
     * Get a sprint by ID
     */
    static async getSprintById(sprintId: string): Promise<SprintResponse> {
        const sprint = await Sprint.findById(sprintId);
        if (!sprint) {
            const error = new Error('Sprint not found');
            (error as any).status = 404;
            throw error;
        }
        return this.formatSprint(sprint);
    }

    /**
     * Create a new sprint for a project (Founder/GM only)
     * Validates no active sprint exists, computes endDate = startDate + 7 days
     */
    static async createSprint(
        projectId: string,
        data: CreateSprintRequest,
        createdByUserId: string
    ): Promise<SprintResponse> {
        const existingActive = await Sprint.findOne({ projectId, status: 'active' });
        if (existingActive) {
            const error = new Error('Project already has an active sprint');
            (error as any).status = 400;
            (error as any).code = 'SPRINT_ALREADY_ACTIVE';
            throw error;
        }

        const startDate = new Date(data.startDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);

        const sprint = new Sprint({
            projectId,
            name: data.name,
            startDate,
            endDate,
            status: 'active',
            createdBy: createdByUserId,
        });

        await sprint.save();
        return this.formatSprint(sprint);
    }

    /**
     * Close an active sprint
     */
    static async closeSprint(sprintId: string): Promise<SprintResponse> {
        const sprint = await Sprint.findById(sprintId);
        if (!sprint) {
            const error = new Error('Sprint not found');
            (error as any).status = 404;
            throw error;
        }
        if (sprint.status === 'closed') {
            const error = new Error('Sprint is already closed');
            (error as any).status = 400;
            (error as any).code = 'SPRINT_ALREADY_CLOSED';
            throw error;
        }

        sprint.status = 'closed';
        await sprint.save();
        return this.formatSprint(sprint);
    }

    static formatSprint(sprint: ISprint): SprintResponse {
        return {
            id: sprint._id.toString(),
            projectId: sprint.projectId.toString(),
            name: sprint.name,
            startDate: sprint.startDate.toISOString(),
            endDate: sprint.endDate.toISOString(),
            status: sprint.status,
            createdBy: sprint.createdBy.toString(),
            createdAt: sprint.createdAt.toISOString(),
            updatedAt: sprint.updatedAt.toISOString(),
        };
    }
}
