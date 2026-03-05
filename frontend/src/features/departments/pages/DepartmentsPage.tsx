import { useState } from 'react';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { useDepartments } from '../hooks/useDepartments';
import { DepartmentList } from '../components/DepartmentList';
import { useAuth } from '../../../context/AuthContext';
import { AssignMemberModal } from '../../../shared/components/AssignMemberModal';

export default function DepartmentsPage() {
    const { departments, loading, error, assignMember } = useDepartments();
    const { user } = useAuth();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);

    const canEdit = user?.role === 'Founder' || user?.role === 'General Manager';

    const openAssignModal = (deptId: string) => {
        setSelectedDeptId(deptId);
        setIsModalOpen(true);
    };

    const handleAssign = async (userId: string) => {
        if (selectedDeptId) {
            await assignMember(selectedDeptId, userId);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Departments</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">Manage company departments and member assignments</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8 text-red-700">
                    {error}
                </div>
            )}

            <DepartmentList
                departments={departments}
                canEdit={canEdit}
                onAssign={openAssignModal}
            />

            <AssignMemberModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAssign={handleAssign}
                title="Assign Member to Department"
            />
        </div>
    );
}
