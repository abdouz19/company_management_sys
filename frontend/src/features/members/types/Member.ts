import type { UserRole } from '../../auth/types/Auth';

export interface Member {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    departmentId?: string;
    departmentName?: string;
    lastLogin?: string;
    createdAt: string;
}

export interface UpdateMemberRequest {
    name?: string;
    role?: UserRole;
    departmentId?: string;
}
