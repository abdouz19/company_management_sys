import { SignupForm } from '../components/SignupForm';

export default function SignupPage() {
    return (
        <div className="min-h-screen bg-gradient-animate bg-gradient-to-br from-blue-900 via-indigo-800 to-purple-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Decorative background shapes */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

            <div className="mb-10 text-center relative z-10">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-100 mb-2 drop-shadow-sm tracking-tight">Deepminds</h1>
                <p className="text-indigo-200 font-medium tracking-wide uppercase text-sm">Company Management Platform</p>
            </div>

            <div className="relative z-10 w-full max-w-md">
                <SignupForm />
            </div>
        </div>
    );
}
