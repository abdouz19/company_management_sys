import axios from 'axios';
import type { SignupRequest, SignupResponse, LoginRequest, LoginResponse } from '../types/Auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const AuthService = {
    /**
     * Register a new user
     */
    async signup(data: SignupRequest): Promise<SignupResponse> {
        const response = await axios.post(`${API_URL}/auth/signup`, data);
        return response.data.data;
    },

    /**
     * Login a user
     */
    async login(data: LoginRequest): Promise<LoginResponse> {
        const response = await axios.post(`${API_URL}/auth/login`, data);
        return response.data.data;
    },
};
