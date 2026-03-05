import { useMembers } from '../hooks/useMembers';
import { Table } from '../../../shared/components/Table';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../../shared/components/Button';

export default function MembersPage() {
    const { members, loading, error, deleteMember } = useMembers();
    const { user: currentUser } = useAuth();

    const isAdmin = currentUser?.role === 'Founder' || currentUser?.role === 'General Manager';

    if (loading) return <LoadingSpinner />;

    const columns = ['Name', 'Email', 'Role', 'Department', 'Last Login', 'Actions'];

    const roleColors: Record<string, string> = {
        Founder: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
        'General Manager': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        Worker: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    };

    const renderCell = (member: any, col: string) => {
        switch (col) {
            case 'Name':
                return <span className="font-medium text-slate-900 dark:text-white">{member.name}</span>;
            case 'Email':
                return <span className="text-slate-600 dark:text-slate-400">{member.email}</span>;
            case 'Role':
                return (
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${roleColors[member.role] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {member.role}
                    </span>
                );
            case 'Department':
                return <span className="text-slate-600 dark:text-slate-400">{member.departmentName || 'Unassigned'}</span>;
            case 'Last Login':
                return <span className="text-slate-500 dark:text-slate-500 text-sm">{member.lastLogin ? new Date(member.lastLogin).toLocaleString() : 'Never'}</span>;
            case 'Actions': {
                const canDelete = isAdmin && member.role !== 'Founder' && member.id !== currentUser?.userId;
                return (
                    <div className="flex gap-2">
                        <Button variant="secondary" className="text-xs py-1 px-2" onClick={() => console.log('Edit', member.id)}>
                            Edit
                        </Button>
                        {canDelete && (
                            <Button variant="danger" className="text-xs py-1 px-2" onClick={() => {
                                if (window.confirm(`Delete ${member.name}?`)) deleteMember(member.id);
                            }}>
                                Delete
                            </Button>
                        )}
                    </div>
                );
            }
            default:
                return null;
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Members</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Manage company members, roles and permissions</p>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 mb-8 text-red-700 dark:text-red-400 rounded-r-lg">
                    {error}
                </div>
            )}

            {members.length === 0 && !loading && !error ? (
                <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <p className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No members found</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">There are currently no members to display.</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <Table columns={columns} data={members} renderCell={renderCell} />
                </div>
            )}
        </div>
    );
}
