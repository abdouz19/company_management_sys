import api from '../../../services/api';
import type { Member, UpdateMemberRequest } from '../types/Member';

export const MemberService = {
    /**
     * List all members
     */
    async listMembers(): Promise<Member[]> {
        const response = await api.get('/members');
        return response.data.data;
    },

    /**
     * Get member by ID
     */
    async getMemberById(id: string): Promise<Member> {
        const response = await api.get(`/members/${id}`);
        return response.data.data;
    },

    /**
     * Update member
     */
    async updateMember(id: string, data: UpdateMemberRequest): Promise<Member> {
        const response = await api.patch(`/members/${id}`, data);
        return response.data.data;
    },

    /**
     * Delete member
     */
    async deleteMember(id: string): Promise<void> {
        await api.delete(`/members/${id}`);
    },
};
