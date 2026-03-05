import { useState, useEffect, useCallback } from 'react';
import { MemberService } from '../services/MemberService';
import type { Member, UpdateMemberRequest } from '../types/Member';

export const useMembers = () => {
    const [members, setMembers] = useState<Member[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchMembers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await MemberService.listMembers();
            setMembers(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch members');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMembers();
    }, [fetchMembers]);

    const updateMember = async (id: string, data: UpdateMemberRequest) => {
        try {
            await MemberService.updateMember(id, data);
            await fetchMembers();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to update member');
        }
    };

    const deleteMember = async (id: string) => {
        try {
            await MemberService.deleteMember(id);
            await fetchMembers();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to delete member');
        }
    };

    return {
        members,
        loading,
        error,
        refresh: fetchMembers,
        updateMember,
        deleteMember,
    };
};
