import { User } from '../models/User';
import { MemberResponse, UpdateMemberRequest } from '../types/member';

export class MemberService {
    /**
     * List all members (role-based)
     */
    static async listMembers(): Promise<MemberResponse[]> {
        const users = await User.find({})
            .populate('departmentId')
            .sort({ createdAt: -1 });

        return users.map(user => ({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role as any,
            departmentId: user.departmentId ? (user.departmentId as any)._id.toString() : undefined,
            departmentName: user.departmentId ? (user.departmentId as any).name : undefined,
            lastLogin: user.lastLogin?.toISOString(),
            createdAt: user.createdAt.toISOString(),
        }));
    }

    /**
     * Get member by ID
     */
    static async getMemberById(id: string): Promise<MemberResponse> {
        const user = await User.findById(id).populate('departmentId');
        if (!user) {
            const error = new Error('Member not found');
            (error as any).status = 404;
            throw error;
        }

        return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role as any,
            departmentId: user.departmentId ? (user.departmentId as any)._id.toString() : undefined,
            departmentName: user.departmentId ? (user.departmentId as any).name : undefined,
            lastLogin: user.lastLogin?.toISOString(),
            createdAt: user.createdAt.toISOString(),
        };
    }

    /**
     * Update member
     */
    static async updateMember(id: string, data: UpdateMemberRequest, updaterRole: string): Promise<MemberResponse> {
        const user = await User.findById(id);
        if (!user) {
            const error = new Error('Member not found');
            (error as any).status = 404;
            throw error;
        }

        // Hierarchy check: General Manager cannot promote to Founder or demote Founder
        if (updaterRole === 'General Manager') {
            if (data.role === 'Founder' || (user.role as any) === 'Founder') {
                const error = new Error('Insufficient permissions to change Founder role');
                (error as any).status = 403;
                throw error;
            }
        }

        if (data.name) user.name = data.name;
        if (data.role) user.role = data.role as any;
        if (data.departmentId !== undefined) user.departmentId = data.departmentId ? (data.departmentId as any) : null;

        await user.save();
        return this.getMemberById(id);
    }

    /**
     * Delete member
     */
    static async deleteMember(id: string): Promise<void> {
        const user = await User.findById(id);
        if (!user) {
            const error = new Error('Member not found');
            (error as any).status = 404;
            throw error;
        }

        // Role check: Founder cannot be deleted
        if (user.role === 'Founder') {
            const error = new Error('Founders cannot be deleted');
            (error as any).status = 403;
            throw error;
        }

        // Hierarchy check: GM cannot delete Founder
        // (Handled by the generic 'Founder cannot be deleted' check above)

        await User.deleteOne({ _id: id });
    }
}
