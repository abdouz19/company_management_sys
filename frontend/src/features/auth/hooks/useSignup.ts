import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/AuthService';
import type { SignupRequest } from '../types/Auth';
import { validatePassword } from '../utils/passwordValidator';

export const useSignup = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const navigate = useNavigate();

    const signup = async (data: SignupRequest) => {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        // Client-side validation
        const passwordValidation = validatePassword(data.password);
        if (!passwordValidation.isValid) {
            setFieldErrors({
                password: passwordValidation.errors.join(', '),
            });
            setLoading(false);
            return;
        }

        try {
            await AuthService.signup(data);
            // On success, redirect to login
            navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
        } catch (err: any) {
            if (err.response?.data?.details) {
                const errors: Record<string, string> = {};
                err.response.data.details.forEach((detail: any) => {
                    if (detail.field) {
                        errors[detail.field] = detail.message;
                    }
                });
                setFieldErrors(errors);
            } else {
                setError(err.response?.data?.error || 'An error occurred during signup');
            }
        } finally {
            setLoading(false);
        }
    };

    return {
        signup,
        loading,
        error,
        fieldErrors,
    };
};
