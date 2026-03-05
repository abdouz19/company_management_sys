import { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useMembers } from '../../features/members/hooks/useMembers';

interface AssignMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAssign: (userId: string) => Promise<void>;
    title: string;
}

export function AssignMemberModal({ isOpen, onClose, onAssign, title }: AssignMemberModalProps) {
    const { members, loading: membersLoading } = useMembers();
    const [selectedUserId, setSelectedUserId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setSelectedUserId('');
            setError(null);
        }
    }, [isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId) return;

        setLoading(true);
        setError(null);
        try {
            await onAssign(selectedUserId);
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to assign member');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Select Member
                    </label>
                    <select
                        className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        disabled={loading || membersLoading}
                        required
                    >
                        <option value="">Choose a member...</option>
                        {members.map((member: any) => (
                            <option key={member.id} value={member.id}>
                                {member.name} ({member.role})
                            </option>
                        ))}
                    </select>
                </div>

                {error && (
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                )}

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" disabled={loading || !selectedUserId}>
                        {loading ? 'Assigning...' : 'Assign Member'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
