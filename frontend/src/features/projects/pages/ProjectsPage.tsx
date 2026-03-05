import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '../hooks/useProjects';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { useAuth } from '../../../context/AuthContext';
import { AssignMemberModal } from '../../../shared/components/AssignMemberModal';
import { CreateProjectModal } from '../components/CreateProjectModal';

export default function ProjectsPage() {
    const navigate = useNavigate();
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>('');

    const { projects, loading, error, deleteProject, updateProject, refresh } = useProjects(statusFilter || undefined);
    const { user } = useAuth();

    const isAdmin = user?.role === 'Founder' || user?.role === 'General Manager';

    const openAssignModal = (projectId: string) => {
        setSelectedProjectId(projectId);
        setIsAssignModalOpen(true);
    };

    const handleAssign = async (userId: string) => {
        if (selectedProjectId) {
            const project = projects.find(p => p.id === selectedProjectId);
            if (project) {
                const newMemberIds = Array.from(new Set([...project.memberIds, userId]));
                await updateProject(selectedProjectId, { memberIds: newMemberIds });
            }
        }
    };

    const statusBadge = (status: string) => {
        if (status === 'completed') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
        if (status === 'active')    return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    };

    if (loading && projects.length === 0) return <LoadingSpinner />;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Projects</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">Track and manage company projects and progress</p>
                </div>
                <div className="flex gap-3 items-center">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                    >
                        <option value="">All Statuses</option>
                        <option value="planning">Planning</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                    {isAdmin && (
                        <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
                            Create Project
                        </Button>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 mb-8 text-red-700 dark:text-red-400 rounded-r-lg">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {projects.map((project) => (
                    <div key={project.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                            <h3
                                className="text-base font-semibold text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors"
                                onClick={() => navigate(`/projects/${project.id}`)}
                            >{project.name}</h3>
                            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusBadge(project.status)}`}>
                                {project.status}
                            </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-5 flex-1 line-clamp-2">
                            {project.description || 'No description provided.'}
                        </p>

                        <div className="mb-5">
                            <div className="flex justify-between items-end mb-1.5">
                                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                    Progress {project.memberIds.length > 0 && `· ${project.memberIds.length} members`}
                                </span>
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{project.progress}%</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                                <div
                                    className="bg-primary-500 h-1.5 rounded-full transition-all duration-300"
                                    style={{ width: `${project.progress}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-700/50 mt-auto">
                            <Button
                                variant="secondary"
                                className="text-xs py-1 px-2.5"
                                onClick={() => navigate(`/projects/${project.id}/sprints`)}
                            >
                                Sprint Board
                            </Button>
                            <div className="flex gap-2">
                                {isAdmin && (
                                    <Button variant="secondary" className="text-xs py-1 px-2.5" onClick={() => openAssignModal(project.id)}>
                                        Assign
                                    </Button>
                                )}
                                {isAdmin && (
                                    <Button
                                        variant="danger"
                                        className="text-xs py-1 px-2.5"
                                        onClick={() => {
                                            if (window.confirm(`Delete project ${project.name}?`)) deleteProject(project.id);
                                        }}
                                    >
                                        Delete
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {projects.length === 0 && (
                    <div className="col-span-full py-16 text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                        <p className="text-slate-500 dark:text-slate-400">No projects found. {isAdmin && 'Click "Create Project" to get started.'}</p>
                    </div>
                )}
            </div>

            <AssignMemberModal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                onAssign={handleAssign}
                title="Assign Member to Project"
            />

            <CreateProjectModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreated={refresh}
            />
        </div>
    );
}
