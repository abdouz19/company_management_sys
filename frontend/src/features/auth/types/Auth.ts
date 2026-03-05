export type UserRole = 'Founder' | 'General Manager' | 'Worker';

export interface User {
    userId: string;
    name: string;
    email: string;
    role: UserRole;
    departmentId?: string;
}

export interface SignupRequest {
    name: string;
    email: string;
    password: string;
    departmentId?: string;
}

export interface SignupResponse {
    userId: string;
    name: string;
    email: string;
    role: UserRole;
    departmentId?: string;
    createdAt: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    expiresIn: number;
    user: User;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}
