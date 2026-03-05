import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useMemberInsights } from '../hooks/useMemberInsights';
import { InsightsFilters } from '../components/InsightsFilters';
import { MemberInsightsTable } from '../components/MemberInsightsTable';
import { ProjectService } from '../../projects/services/ProjectService';
import { DepartmentService } from '../../departments/services/DepartmentService';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import type { Project } from '../../projects/types/Project';
import type { Department } from '../../departments/types/Department';

export default function InsightsPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { rows, loading, error, projectId, setProjectId, departmentId, setDepartmentId } = useMemberInsights();

    const [projects, setProjects] = useState<Project[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);

    // Guard: GM only
    useEffect(() => {
        if (user && user.role !== 'General Manager') {
            navigate('/', { replace: true });
        }
    }, [user, navigate]);

    useEffect(() => {
        ProjectService.listProjects().then(setProjects).catch(() => {});
        DepartmentService.listDepartments().then(setDepartments).catch(() => {});
    }, []);

    if (user?.role !== 'General Manager') return null;

    return (
        <div className="w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Member Insights
                </h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
                    Ranked view of all members by task completion across projects.
                </p>
            </div>

            {/* Filters */}
            <div className="glass-panel rounded-2xl p-4 mb-6">
                <InsightsFilters
                    projects={projects.map(p => ({ id: p.id, name: p.name }))}
                    departments={departments.map(d => ({ id: d.id, name: d.name }))}
                    selectedProjectId={projectId}
                    selectedDepartmentId={departmentId}
                    onProjectChange={setProjectId}
                    onDepartmentChange={setDepartmentId}
                />
            </div>

            {error && <ErrorAlert message={error} />}

            {/* Table */}
            <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {loading ? 'Loading…' : `${rows.length} member${rows.length !== 1 ? 's' : ''}`}
                        {projectId || departmentId ? ' (filtered)' : ''}
                    </p>
                </div>
                <MemberInsightsTable rows={rows} loading={loading} />
            </div>
        </div>
    );
}
