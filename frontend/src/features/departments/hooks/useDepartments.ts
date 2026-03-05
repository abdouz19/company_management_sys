import { useState, useEffect, useCallback } from 'react';
import { DepartmentService } from '../services/DepartmentService';
import type { Department } from '../types/Department';

export const useDepartments = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDepartments = useCallback(async () => {
        setLoading(true);
        try {
            const data = await DepartmentService.listDepartments();
            setDepartments(data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch departments');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDepartments();
    }, [fetchDepartments]);

    const assignMember = async (departmentId: string, userId: string) => {
        try {
            await DepartmentService.assignMember(departmentId, userId);
            await fetchDepartments(); // Refresh list to update counts
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to assign member');
        }
    };

    const unassignMember = async (departmentId: string, userId: string) => {
        try {
            await DepartmentService.unassignMember(departmentId, userId);
            await fetchDepartments();
        } catch (err: any) {
            throw new Error(err.response?.data?.error || 'Failed to unassign member');
        }
    };

    return {
        departments,
        loading,
        error,
        refresh: fetchDepartments,
        assignMember,
        unassignMember,
    };
};
