import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';
import { useLogin } from '../hooks/useLogin';

export function LoginForm() {
    const location = useLocation();
    const successMessage = location.state?.message;

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const { login, loading, error } = useLogin();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await login(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="glass p-8 rounded-2xl w-full text-slate-100">
            <h2 className="text-3xl font-bold mb-8 text-center text-white drop-shadow-sm">Welcome Back</h2>

            {successMessage && (
                <div className="bg-green-500/20 border border-green-500/50 text-green-100 px-4 py-3 rounded-lg mb-6 backdrop-blur-sm">
                    {successMessage}
                </div>
            )}

            {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-100 px-4 py-3 rounded-lg mb-6 backdrop-blur-sm">
                    {error}
                </div>
            )}

            <div className="space-y-5">
                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="********"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />
            </div>

            <Button type="submit" variant="primary" className="w-full mt-8 py-3 text-lg btn-primary" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In'}
            </Button>

            <p className="mt-6 text-center text-sm text-indigo-200">
                Don't have an account?{' '}
                <Link to="/signup" className="text-white font-semibold hover:text-blue-300 transition-colors hover:underline">
                    Request Access
                </Link>
            </p>
        </form>
    );
}
