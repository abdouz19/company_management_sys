import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';
import { useSignup } from '../hooks/useSignup';

export function SignupForm() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        departmentId: '',
    });

    const { signup, loading, error, fieldErrors } = useSignup();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await signup(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="glass p-8 rounded-2xl w-full text-slate-100">
            <h2 className="text-3xl font-bold mb-8 text-center text-white drop-shadow-sm">Create Account</h2>

            {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-100 px-4 py-3 rounded-lg mb-6 backdrop-blur-sm">
                    {error}
                </div>
            )}

            <div className="space-y-4">
                <Input
                    label="Full Name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    error={fieldErrors.name}
                    required
                />

                <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={fieldErrors.email}
                    required
                />

                <Input
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="********"
                    value={formData.password}
                    onChange={handleChange}
                    error={fieldErrors.password}
                    required
                />

                <div className="mb-2">
                    <label className="block mb-1.5 text-sm font-semibold text-slate-200">Department (Optional)</label>
                    <select
                        name="departmentId"
                        className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border rounded-xl px-4 py-2.5 w-full text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 hover:bg-white border-transparent shadow-sm"
                        value={formData.departmentId}
                        onChange={handleChange}
                    >
                        <option value="" className="text-slate-800">Select Department</option>
                        <option value="Backend" className="text-slate-800">Backend</option>
                        <option value="Frontend" className="text-slate-800">Frontend</option>
                        <option value="Mobile" className="text-slate-800">Mobile</option>
                        <option value="AI" className="text-slate-800">AI</option>
                        <option value="Business" className="text-slate-800">Business</option>
                        <option value="Engineering" className="text-slate-800">Engineering</option>
                        <option value="Design" className="text-slate-800">Design</option>
                    </select>
                </div>
            </div>

            <Button type="submit" variant="primary" className="w-full mt-8 py-3 text-lg btn-primary" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>

            <p className="mt-6 text-center text-sm text-indigo-200">
                Already have an account?{' '}
                <Link to="/login" className="text-white font-semibold hover:text-blue-300 transition-colors hover:underline">
                    Log In
                </Link>
            </p>
        </form>
    );
}
