import React, { useState, useEffect } from 'react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Input';
import type { Task } from '../types/Task';

interface EditTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: Task;
    onSubmit: (title: string, description: string) => Promise<void>;
}

export function EditTaskModal({ isOpen, onClose, task, onSubmit }: EditTaskModalProps) {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description ?? '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [titleError, setTitleError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setTitle(task.title);
            setDescription(task.description ?? '');
            setError(null);
            setTitleError(null);
        }
    }, [isOpen, task]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTitleError(null);
        setError(null);

        if (!title.trim()) {
            setTitleError('Task title is required');
            return;
        }
        if (title.trim().length > 200) {
            setTitleError('Task title must not exceed 200 characters');
            return;
        }

        setLoading(true);
        try {
            await onSubmit(title.trim(), description.trim());
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to update task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Edit Task">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    error={titleError || undefined}
                    maxLength={200}
                    autoFocus
                    aria-label="Task title"
                />
                <div>
                    <label className="block mb-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Description <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        placeholder="Add more details..."
                        maxLength={2000}
                        rows={3}
                        aria-label="Task description"
                        className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-700/50 rounded-xl px-4 py-2.5 w-full text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 resize-none"
                    />
                </div>

                {error && (
                    <p className="text-red-500 text-sm font-medium" role="alert">{error}</p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
