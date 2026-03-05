import { Department } from '../models/Department';
import { User } from '../models/User';
import { DepartmentResponse } from '../types/department';

export class DepartmentService {
    /**
     * List all departments with member counts
     */
    static async listDepartments(): Promise<DepartmentResponse[]> {
        const departments = await Department.find({}).sort({ name: 1 });

        // Aggregate member counts
        const memberCounts = await User.aggregate([
            { $match: { departmentId: { $ne: null } } },
            { $group: { _id: '$departmentId', count: { $sum: 1 } } }
        ]);

        const countMap = new Map(memberCounts.map(item => [item._id.toString(), item.count]));

        return departments.map(dept => ({
            id: dept._id.toString(),
            name: dept.name,
            memberCount: countMap.get(dept._id.toString()) || 0,
            createdAt: dept.createdAt.toISOString(),
        }));
    }

    /**
     * Assign a member to a department
     */
    static async assignMember(departmentId: string, userId: string): Promise<void> {
        // Check if department exists
        const department = await Department.findById(departmentId);
        if (!department) {
            const error = new Error('Department not found');
            (error as any).status = 404;
            (error as any).code = 'DEPARTMENT_NOT_FOUND';
            throw error;
        }

        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            const error = new Error('User not found');
            (error as any).status = 404;
            (error as any).code = 'USER_NOT_FOUND';
            throw error;
        }

        // Update user's department
        user.departmentId = department._id;
        await user.save();
    }

    /**
     * Unassign a member from their current department
     */
    static async unassignMember(userId: string): Promise<void> {
        const user = await User.findById(userId);
        if (!user) {
            const error = new Error('User not found');
            (error as any).status = 404;
            (error as any).code = 'USER_NOT_FOUND';
            throw error;
        }

        user.departmentId = undefined;
        await user.save();
    }
}
