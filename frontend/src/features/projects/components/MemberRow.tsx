import { VentureLeadBadge } from './VentureLeadBadge';
import type { ProjectMember } from '../types/Project';

interface MemberRowProps {
    member: ProjectMember;
    isGM: boolean;
    onAssign: (userId: string) => void;
    onRemove: () => void;
}

const roleColour: Record<string, string> = {
    'Founder': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
    'General Manager': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    'Worker': 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
};

function getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function MemberRow({ member, isGM, onAssign, onRemove }: MemberRowProps) {
    const initials = getInitials(member.name);

    return (
        <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
                {/* Avatar */}
                <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {initials}
                </div>

                {/* Info */}
                <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {member.name}
                        </span>
                        {member.isVentureLead && <VentureLeadBadge />}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${roleColour[member.role] ?? roleColour['Worker']}`}>
                            {member.role}
                        </span>
                        {member.departmentName && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">{member.departmentName}</span>
                        )}
                    </div>
                </div>
            </div>

            {/* GM Controls */}
            {isGM && (
                <div className="flex-shrink-0 ml-4">
                    {member.isVentureLead ? (
                        <button
                            onClick={onRemove}
                            className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                            aria-label={`Remove Venture Lead from ${member.name}`}
                        >
                            Remove Lead
                        </button>
                    ) : (
                        <button
                            onClick={() => onAssign(member.userId)}
                            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                            aria-label={`Assign ${member.name} as Venture Lead`}
                        >
                            Assign as Lead
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
