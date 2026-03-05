export type UserRole = 'Founder' | 'General Manager' | 'Worker';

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
  role: 'Founder' | 'General Manager' | 'Worker';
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
  user: {
    userId: string;
    name: string;
    email: string;
    role: 'Founder' | 'General Manager' | 'Worker';
    departmentId?: string;
  };
}

