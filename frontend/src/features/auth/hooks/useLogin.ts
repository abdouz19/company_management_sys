import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { AuthService } from '../services/AuthService';
import type { LoginRequest } from '../types/Auth';

export const useLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { login: setAuthData } = useAuth();
    const navigate = useNavigate();

    const login = async (data: LoginRequest) => {
        setLoading(true);
        setError(null);

        try {
            const result = await AuthService.login(data);
            // Update global auth context
            setAuthData(result.user, result.accessToken);
            // Redirect to dashboard (to be implemented)
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return {
        login,
        loading,
        error,
    };
};
